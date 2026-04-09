"""
AI Interpretation Service
Converts extracted doctor note text into structured, easy-to-understand information
Uses open-source NLP: spaCy + rule-based extraction
No external API dependencies - fully offline
"""
import json
import logging
import re
from typing import Optional, List

logger = logging.getLogger(__name__)


class AIInterpretationService:
    """Service for AI-powered interpretation using open-source NLP tools"""

    def __init__(self):
        self.nlp_available = False
        self._check_dependencies()
        self._setup_medical_keywords()

    def _check_dependencies(self):
        """Check if spaCy is available"""
        try:
            import spacy
            try:
                self.nlp = spacy.load("en_core_web_sm")
                self.nlp_available = True
                logger.info("spaCy English model loaded")
            except OSError:
                logger.warning("spaCy model not found. Install with: python -m spacy download en_core_web_sm")
                self.nlp_available = False
        except ImportError:
            logger.warning("spaCy not available - install with: pip install spacy")
            self.nlp_available = False

    def _setup_medical_keywords(self):
        """Setup medical condition detection patterns"""
        
        # Medical conditions with regex patterns
        self.conditions = {
            "anemia": {
                "keywords": ["खून की कमी", "anemia", "hemoglobin", "hb", "iron deficiency", "low hb"],
                "remedies": ["आयरन युक्त खाना लें", "दालें और पालक खाएं", "दूध पिएं"],
            },
            "gestational_diabetes": {
                "keywords": ["शुगर", "diabetes", "glucose", "rbs", "fbs", "blood sugar", "gtt"],
                "remedies": ["चीनी और मिठाई कम करें", "नियमित जांच करवाएं", "व्यायाम करें"],
            },
            "hypertension": {
                "keywords": ["ब्लड प्रेशर", "high bp", "pressure", "hypertension", "bp high"],
                "remedies": ["नमक कम करें", "तनाव से बचें", "आराम करें"],
            },
            "thyroid": {
                "keywords": ["थायराइड", "thyroid", "tsh", "t4", "t3"],
                "remedies": ["नियमित दवा लें", "आयोडीन युक्त खाना खाएं"],
            },
            "infection": {
                "keywords": ["संक्रमण", "infection", "fever", "urine", "uti", "yeast", "बुखार"],
                "remedies": ["पानी खूब पिएं", "स्वच्छता रखें", "डॉक्टर की दवा लें"],
            },
            "preeclampsia": {
                "keywords": ["प्रीक्लेम्पसिया", "preeclampsia", "प्रोटीन", "protein in urine"],
                "remedies": ["बिस्तर पर आराम करें", "नमक कम करें", "तुरंत डॉक्टर से मिलें"],
            },
        }

        # Instruction patterns
        self.instruction_keywords = [
            "medicine", "दवा", "tablet", "गोली", "medicine",
            "rest", "आराम", "bed",
            "diet", "खाना", "खान-पान",
            "exercise", "व्यायाम", "चलना",
            "follow up", "फॉलो अप", "जांच",
            "take", "लें", "use", "लगाएं",
        ]

        # Warning/Alert patterns
        self.warning_keywords = [
            "emergency", "तुरंत", "immediately", "अगर",
            "bleeding", "खून", "blood",
            "pain", "दर्द",
            "severe", "तीव्र", "अत्यधिक",
            "fever", "बुखार",
            "high", "तेज",
            "avoid", "बचें", "न करें", "dont",
            "danger", "खतरा",
            "critical", "गंभीर",
        ]

    async def interpret_doctor_note(
        self,
        extracted_text: str,
        patient_name: str = "रोगी",
        pregnancy_month: Optional[int] = None,
    ) -> dict:
        """
        Interpret extracted doctor note text using open-source NLP
        
        Args:
            extracted_text: Raw text extracted by OCR
            patient_name: Patient's name in Hindi
            pregnancy_month: Current pregnancy month (if known)
            
        Returns:
            dict with summary, key_points, warnings, instructions, conditions
        """
        if not extracted_text or not extracted_text.strip():
            return {
                "summary": "कोई टेक्स्ट निकाला नहीं जा सका। कृपया स्पष्ट छवि अपलोड करें।",
                "key_points": [],
                "warnings": [],
                "instructions": [],
                "conditions": [],
            }

        try:
            return self._rule_based_interpretation(extracted_text, pregnancy_month)
        except Exception as e:
            logger.error(f"Interpretation failed: {str(e)}")
            return self._fallback_interpretation(extracted_text, pregnancy_month)

    def _rule_based_interpretation(self, text: str, pregnancy_month: Optional[int]) -> dict:
        """
        Rule-based interpretation using pattern matching and keyword detection
        This works completely offline without any external dependencies
        """
        text_lower = text.lower()

        # Detect conditions
        detected_conditions = self._detect_conditions(text_lower)

        # Extract instructions
        instructions = self._extract_instructions(text, text_lower)

        # Extract warnings
        warnings = self._extract_warnings(text, text_lower)

        # Generate key points
        key_points = self._generate_key_points(detected_conditions, text_lower)

        # Generate summary
        summary = self._generate_summary(detected_conditions, pregnancy_month)

        return {
            "summary": summary,
            "key_points": key_points,
            "warnings": warnings,
            "instructions": instructions,
            "conditions": detected_conditions,
        }

    def _detect_conditions(self, text_lower: str) -> List[str]:
        """Detect medical conditions from text"""
        detected = []
        
        for condition_name, condition_data in self.conditions.items():
            for keyword in condition_data["keywords"]:
                if keyword.lower() in text_lower:
                    if condition_name not in detected:
                        detected.append(condition_name)
                    break
        
        return detected

    def _extract_instructions(self, original_text: str, text_lower: str) -> List[str]:
        """Extract medical instructions from text"""
        instructions = []

        # Common instructions based on keywords
        if any(word in text_lower for word in ["medicine", "दवा", "tablet", "गोली"]):
            instructions.append("डॉक्टर द्वारा निर्धारित सभी दवाएं समय पर लें")

        if any(word in text_lower for word in ["rest", "आराम", "bed"]):
            instructions.append("पर्याप्त आराम करें और बिस्तर पर लेटें")

        if any(word in text_lower for word in ["diet", "खान-पान", "खाना"]):
            instructions.append("स्वस्थ और संतुलित आहार लें")

        if any(word in text_lower for word in ["exercise", "व्यायाम", "walk"]):
            instructions.append("हल्का व्यायाम और टहलना करें")

        if any(word in text_lower for word in ["follow", "फॉलो", "follow up"]):
            instructions.append("नियमित जांच के लिए डॉक्टर से मिलने जाएं")

        # Add condition-specific remedies
        for condition in self._detect_conditions(text_lower):
            if condition in self.conditions:
                remedies = self.conditions[condition].get("remedies", [])
                instructions.extend(remedies[:2])  # Add first 2 remedies

        # Add defaults if no instructions found
        if not instructions:
            instructions = [
                "डॉक्टर की सभी दवाएं निर्धारित अनुसार लें",
                "स्वस्थ आहार खाएं और पर्याप्त पानी पिएं",
                "नियमित जांच के लिए जाएं",
            ]

        return list(set(instructions))[:5]  # Remove duplicates, limit to 5

    def _extract_warnings(self, original_text: str, text_lower: str) -> List[str]:
        """Extract warnings and alerts from text"""
        warnings = []

        # Check for emergency indicators
        if any(word in text_lower for word in ["emergency", "तुरंत", "immediately"]):
            warnings.append("तुरंत डॉक्टर से संपर्क करें")

        # Check for bleeding
        if any(word in text_lower for word in ["bleeding", "खून", "blood"]):
            warnings.append("असामान्य रक्तस्राव होने पर तुरंत अस्पताल जाएं")

        # Check for severe pain
        if "pain" in text_lower or "दर्द" in text_lower:
            if any(word in text_lower for word in ["severe", "तीव्र", "high", "तेज"]):
                warnings.append("तीव्र दर्द होने पर तुरंत डॉक्टर को सूचित करें")

        # Check for fever
        if any(word in text_lower for word in ["fever", "बुखार"]):
            if any(word in text_lower for word in ["high", "तेज", "temperature"]):
                warnings.append("तेज बुखार होने पर तुरंत दवा लें और डॉक्टर को बताएं")

        # Add condition-specific warnings
        if "gestational_diabetes" in self._detect_conditions(text_lower) or any(
            word in text_lower for word in ["sugar", "diabetes", "glucose"]
        ):
            warnings.append("अत्यधिक मीठा खाना और शुगर युक्त वस्तुएं न खाएं")

        if "hypertension" in self._detect_conditions(text_lower) or any(
            word in text_lower for word in ["bp", "pressure", "hypertension"]
        ):
            warnings.append("अत्यधिक नमक, तनाव और भारी काम से बचें")

        if "preeclampsia" in self._detect_conditions(text_lower) or any(
            word in text_lower for word in ["preeclampsia", "proteinuria"]
        ):
            warnings.append("यह गंभीर स्थिति है - नियमित जांच अत्यावश्यक है")

        # Add default warning if none found
        if not warnings:
            warnings.append("असामान्य लक्षण दिखने पर तुरंत डॉक्टर से मिलें")

        return warnings[:4]  # Limit to 4 warnings

    def _generate_key_points(self, conditions: List[str], text_lower: str) -> List[str]:
        """Generate key points from detected conditions and text"""
        points = []

        # Add condition-related points
        for condition in conditions:
            if condition == "anemia":
                points.append("आयरन की कमी का इलाज जारी रखें")
            elif condition == "gestational_diabetes":
                points.append("ब्लड शुगर को नियंत्रण में रखना महत्वपूर्ण है")
            elif condition == "hypertension":
                points.append("उच्च रक्तचाप को नियंत्रण में रखें")
            elif condition == "thyroid":
                points.append("थायराइड की दवा नियमित लें")
            elif condition == "infection":
                points.append("संक्रमण से बचें और स्वच्छता रखें")
            elif condition == "preeclampsia":
                points.append("यह गंभीर स्थिति है - सावधानी रखें")

        # Add medication points
        if any(word in text_lower for word in ["medicine", "दवा", "tablet"]):
            points.append("डॉक्टर की सभी दवाएं समय पर लें")

        # Add nutrition points
        if any(word in text_lower for word in ["diet", "nutrition", "खाना"]):
            points.append("स्वस्थ और संतुलित भोजन करें")

        # Add follow-up points
        if any(word in text_lower for word in ["follow", "फॉलो", "checkup", "जांच"]):
            points.append("नियमित जांच के लिए डॉक्टर से मिलते रहें")

        # Add defaults if not enough points
        if len(points) < 2:
            points.append("डॉक्टर की सभी सलाह का पालन करें")
            points.append("किसी समस्या के लिए तुरंत डॉक्टर से संपर्क करें")

        return points[:5]  # Limit to 5 points

    def _generate_summary(self, conditions: List[str], pregnancy_month: Optional[int]) -> str:
        """Generate a summary based on detected conditions"""
        
        if not conditions:
            return "डॉक्टर ने आपकी जांच के बाद कुछ सुझाव दिए हैं। दवाएं समय पर लें और नियमित जांच करवाते रहें। किसी समस्या के लिए तुरंत डॉक्टर से संपर्क करें।"

        condition_names = {
            "anemia": "खून की कमी",
            "gestational_diabetes": "गर्भावधि शुगर",
            "hypertension": "उच्च रक्तचाप",
            "thyroid": "थायराइड समस्या",
            "infection": "संक्रमण",
            "preeclampsia": "प्रीक्लेम्पसिया",
        }

        detected_names = [condition_names.get(c, c) for c in conditions if c in condition_names]
        condition_str = ", ".join(detected_names)

        pregnancy_context = ""
        if pregnancy_month:
            pregnancy_context = f"आप गर्भावस्था के {pregnancy_month} महीने में हैं। "

        summary = f"{pregnancy_context}डॉक्टर ने {condition_str} का पता लगाया है। यह नियंत्रण योग्य स्थिति है लेकिन सावधानी की आवश्यकता है। सभी दवाएं समय पर लें, स्वस्थ आहार खाएं, और नियमित जांच करवाएं। किसी असामान्य लक्षण के लिए तुरंत डॉक्टर से संपर्क करें।"

        return summary

    def _fallback_interpretation(self, text: str, pregnancy_month: Optional[int]) -> dict:
        """Fallback interpretation - very simple pattern matching"""
        
        text_lower = text.lower()

        # Simple condition detection
        conditions = []
        if any(c in text_lower for c in ["anemia", "खून की कमी", "hemoglobin"]):
            conditions.append("anemia")
        if any(c in text_lower for c in ["diabetes", "शुगर", "glucose"]):
            conditions.append("gestational_diabetes")
        if any(c in text_lower for c in ["pressure", "hypertension", "bp"]):
            conditions.append("hypertension")

        return {
            "summary": "डॉक्टर ने आपकी जांच पूरी कर ली है। दवाएं समय पर लें और डॉक्टर की सभी सलाह का पालन करें।",
            "key_points": ["डॉक्टर की दवा नियमित लें", "स्वस्थ आहार खाएं", "नियमित जांच करवाएं"],
            "warnings": ["असामान्य लक्षण होने पर तुरंत डॉक्टर से मिलें"],
            "instructions": ["दवा समय पर लें", "आराम करें", "आहार का ध्यान रखें"],
            "conditions": conditions,
        }


# Singleton instance
_ai_service: Optional[AIInterpretationService] = None


def get_ai_service() -> AIInterpretationService:
    """Get AI interpretation service instance"""
    global _ai_service
    if _ai_service is None:
        _ai_service = AIInterpretationService()
    return _ai_service
