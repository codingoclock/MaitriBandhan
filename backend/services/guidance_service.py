"""
Monthly Guidance Service
Generates pregnancy guidance customized by month and medical context
Uses local database and rule-based customization
No external API dependencies - fully offline
"""
import logging
from typing import Optional

logger = logging.getLogger(__name__)


class GuidanceService:
    """Service for generating customized pregnancy guidance"""

    def __init__(self):
        self._setup_guidance_data()

    def _setup_guidance_data(self):
        """Setup comprehensive guidance data for each pregnancy month"""
        
        # Expanded guidance data for each month with condition awareness
        self.BASE_GUIDANCE = {
            1: {
                "title": "गर्भावस्था का 1 महीना",
                "summary": "पहला महीना महत्वपूर्ण है। नियमित जांच करवाएं और स्वस्थ जीवनशैली बनाएं।",
                "diet": ["दालें", "हरी सब्जियां", "अंडे", "दूध", "फल", "मेवे"],
                "foods_to_avoid": ["कच्चा मांस", "अत्यधिक कैफीन", "अचार", "मसालेदार खाना"],
                "precautions": ["नियमित जांच करवाएं", "तनाव से बचें", "पर्याप्त आराम लें"],
                "exercise": "हल्का व्यायाम करें, टहलना ठीक है।",
                "medical_notes": "फोलिक एसिड सप्लीमेंट लें, विटामिन B12 का ध्यान रखें।",
                "warning_signs": ["अत्यधिक मतली", "पेट दर्द", "रक्तस्राव"],
            },
            2: {
                "title": "गर्भावस्था का 2 महीना",
                "summary": "हार्मोन परिवर्तन शुरू होते हैं। शारीरिक परिवर्तन सामान्य हैं।",
                "diet": ["आयरन युक्त खाना", "कैल्शियम", "दूध उत्पाद", "हरी पत्तेदार सब्जियां"],
                "foods_to_avoid": ["तीव्र मसालेदार खाना", "अत्यधिक चीनी", "तेल में तला हुआ"],
                "precautions": ["मतली से निपटें", "आराम को प्राथमिकता दें", "पर्याप्त पानी पिएं"],
                "exercise": "हल्का योग और टहलना करें।",
                "medical_notes": "दूसरी जांच की तैयारी करें। आयरन सप्लीमेंट लेना शुरू करें।",
                "warning_signs": ["गंभीर उल्टी", "चक्कर आना", "असामान्य रक्तस्राव"],
            },
            3: {
                "title": "गर्भावस्था का 3 महीना",
                "summary": "पहली तिमाही खत्म होती है। शारीरिक परिवर्तन स्पष्ट हो सकते हैं।",
                "diet": ["प्रोटीन", "फल", "सब्जियां", "दूध", "अंडे", "दही"],
                "foods_to_avoid": ["कच्चा अंडा", "अपास्चुरीकृत दूध", "कच्चा मीट"],
                "precautions": ["हल्का व्यायाम करें", "स्किन केयर शुरू करें", "पर्याप्य पानी"],
                "exercise": "स्विमिंग और योग अच्छे विकल्प हैं।",
                "medical_notes": "अल्ट्रासाउंड करवाएं। कैल्शियम का सेवन बढ़ाएं।",
                "warning_signs": ["तीव्र पेट दर्द", "भारी रक्तस्राव", "हल्के न पड़ना"],
            },
            4: {
                "title": "गर्भावस्था का 4 महीना",
                "summary": "दूसरी तिमाही शुरू। भ्रूण तेजी से विकास करता है।",
                "diet": ["दूध उत्पाद", "मेवे", "बीज", "दालें", "अनाज", "ताज़ी सब्जियां"],
                "foods_to_avoid": ["कच्चा फल या सब्जी धोए बिना", "पैस्टराइज़ न किया हुआ", "अत्यधिक नमक"],
                "precautions": ["वजन पर नजर रखें", "सोने की स्थिति सुधारें", "नियमित व्यायाम"],
                "exercise": "टहलना, तैराकी, हल्का योग।",
                "medical_notes": "बच्चे की गतिविधि महसूस करना शुरू हो सकता है।",
                "warning_signs": ["जननांग पर दबाव", "पेट में ऐंठन", "योनि स्राव में बदलाव"],
            },
            5: {
                "title": "गर्भावस्था का 5 महीना",
                "summary": "बच्चे की गतिविधि स्पष्ट महसूस होने लगती है।",
                "diet": ["संतुलित आहार", "पानी (8-10 गिलास)", "ताज़े फल", "कच्ची सब्जियां"],
                "foods_to_avoid": ["अत्यधिक नमक", "तीव्र मसाला", "कच्चा दूध उत्पाद"],
                "precautions": ["दबाव से बचें", "पूरी रात आराम करें", "कोमल व्यायाम"],
                "exercise": "टहलना, तैराकी सबसे सुरक्षित।",
                "medical_notes": "मातृ स्वास्थ्य कार्ड के लिए सभी रिकॉर्ड इकट्ठा करें।",
                "warning_signs": ["अचानक रक्तस्राव", "जननांग दर्द", "तरल पदार्थ का रिसाव"],
            },
            6: {
                "title": "गर्भावस्था का 6 महीना",
                "summary": "भ्रूण का विकास तेज़ है। स्वास्थ्य जांच अत्यावश्यक है।",
                "diet": ["पोषक तत्व समृद्ध", "अतिरिक्त दूध", "अंडे", "मांस", "मछली"],
                "foods_to_avoid": ["कच्चा दूध उत्पाद", "अत्यधिक मसाला", "शराब"],
                "precautions": ["व्यायाम जारी रखें", "सोने की स्थिति महत्वपूर्ण", "पर्याप्त पानी"],
                "exercise": "रोज़ 30 मिनट टहलना, हल्का योग।",
                "medical_notes": "ब्लड शुगर टेस्ट (जीटीटी) करवाएं।",
                "warning_signs": ["शुगर के लक्षण", "सूजन अत्यधिक", "दबाव बहुत अधिक"],
            },
            7: {
                "title": "गर्भावस्था का 7 महीना",
                "summary": "तीसरी तिमाही शुरू। प्रसव की तैयारी शुरू करें।",
                "diet": ["कैल्शियम समृद्ध", "प्रोटीन", "दूध", "दही", "पनीर", "मछली"],
                "foods_to_avoid": ["कच्चा या अधपका दूध", "अत्यधिक नमक", "तीव्र मसाला"],
                "precautions": ["भारी वजन न उठाएं", "लंबी यात्रा से बचें", "पर्याप्त आराम"],
                "exercise": "हल्का व्यायाम, टहलना, तैराकी।",
                "medical_notes": "प्रसव की तैयारी शुरू करें, अस्पताल चुनें।",
                "warning_signs": ["प्रसव पीड़ा जैसी संवेदना", "भारी रक्तस्राव", "तरल पदार्थ रिसाव"],
            },
            8: {
                "title": "गर्भावस्था का 8 महीना",
                "summary": "प्रसव निकट है। आराम को प्राथमिकता दें।",
                "diet": ["पौष्टिक और हल्का खाना", "तरल पदार्थ", "ताज़े फल", "स्वस्थ भोजन"],
                "foods_to_avoid": ["भारी या चिकना खाना", "अत्यधिक मसाला", "कच्चा खाना"],
                "precautions": ["बहुत चलें नहीं", "बिस्तर पर आराम बढ़ाएं", "तनाव कम करें"],
                "exercise": "बहुत हल्का व्यायाम, धीरे टहलना।",
                "medical_notes": "प्रसव की सभी तैयारी पूरी करें।",
                "warning_signs": ["नियमित दर्द", "भारी रक्तस्राव", "बेहोशी के संकेत"],
            },
            9: {
                "title": "गर्भावस्था का 9 महीना",
                "summary": "प्रसव की प्रत्याशा। हर समय तैयार रहें।",
                "diet": ["आसान पचने वाला", "हल्का खाना", "तरल पदार्थ", "पोषक तत्व वाला"],
                "foods_to_avoid": ["भारी खाना", "चिकने व्यंजन", "अत्यधिक मसाला"],
                "precautions": ["हमेशा तैयार रहें", "डॉक्टर के संपर्क में रहें", "अस्पताल का रास्ता जानें"],
                "exercise": "बहुत कम व्यायाम, आराम सर्वोत्तम।",
                "medical_notes": "किसी भी संकेत पर तुरंत अस्पताल जाएं।",
                "warning_signs": ["नियमित संकुचन", "तरल पदार्थ का रिसाव", "भारी रक्तस्राव"],
            },
        }

        # Condition-specific guidance modifications
        self.condition_modifications = {
            "anemia": {
                "diet_additions": ["पालक", "सेब", "किशमिश", "गुड़", "आयरन फोर्टिफाइड अनाज"],
                "special_precautions": ["नियमित फेरिटिन जांच करवाएं"],
                "note": "आयरन सप्लीमेंट नियमित लें।",
            },
            "gestational_diabetes": {
                "diet_additions": ["कम ग्लाइसेमिक इंडेक्स खाना"],
                "foods_to_avoid_additions": ["चीनी", "मीठा खाना", "सफेद चावल"],
                "special_precautions": ["नियमित शुगर जांच", "व्यायाम अनिवार्य"],
                "note": "रक्त शर्करा नियंत्रण में रखना अत्यावश्यक है।",
            },
            "hypertension": {
                "diet_additions": ["कम नमक वाला खाना", "पोटेशियम युक्त"],
                "special_precautions": ["नमक सीमित करें", "नियमित बीपी जांच"],
                "note": "उच्च रक्तचाप को नियंत्रण में रखना महत्वपूर्ण है।",
            },
            "thyroid": {
                "diet_additions": ["आयोडीन युक्त नमक", "समुद्री भोजन"],
                "special_precautions": ["नियमित दवा लें", "थायराइड जांच"],
                "note": "थायराइड दवा समय पर लेना आवश्यक है।",
            },
            "infection": {
                "special_precautions": ["स्वच्छता रखें", "पर्याप्त पानी पिएं"],
                "note": "संक्रमण से बचने के लिए स्वच्छता अत्यावश्यक है।",
            },
            "preeclampsia": {
                "special_precautions": ["नमक कम करें", "भारी व्यायाम न करें", "बिस्तर पर आराम"],
                "note": "यह गंभीर स्थिति है - नियमित जांच अत्यावश्यक है।",
            },
        }

    async def get_monthly_guidance(
        self,
        pregnancy_month: int,
        medical_context: Optional[dict] = None,
    ) -> dict:
        """
        Generate guidance for a specific pregnancy month
        Customized with medical context from doctor notes if available
        """
        try:
            if pregnancy_month < 1 or pregnancy_month > 9:
                return {"error": "गर्भावस्था 1-9 महीने के लिए गाइड उपलब्ध है"}

            base = self.BASE_GUIDANCE.get(pregnancy_month, {})

            # If medical context available, customize guidance
            if medical_context and medical_context.get("conditions"):
                return self._generate_customized_guidance(
                    pregnancy_month, base, medical_context
                )
            else:
                return self._generate_default_guidance(pregnancy_month, base)

        except Exception as e:
            logger.error(f"Error generating guidance: {str(e)}")
            return {"error": "गाइड उत्पन्न करने में त्रुटि"}

    def _generate_customized_guidance(
        self, month: int, base: dict, medical_context: dict
    ) -> dict:
        """Generate customized guidance with medical context"""
        
        conditions = medical_context.get("conditions", [])
        
        # Start with base guidance
        guidance = {
            "month": month,
            "title": base.get("title", f"गर्भावस्था का {month} महीना"),
            "summary": base.get("summary", "नियमित स्वास्थ्य जांच करवाएं और स्वस्थ जीवनशैली बनाएं।"),
            "diet": base.get("diet", []),
            "foods_to_avoid": base.get("foods_to_avoid", []),
            "precautions": base.get("precautions", []),
            "exercise": base.get("exercise", "नियमित हल्का व्यायाम करें।"),
            "medical_notes": base.get("medical_notes", "अपने डॉक्टर से नियमित जांच करवाएं।"),
            "warning_signs": base.get("warning_signs", []),
            "is_personalized": True,
        }

        # Customize based on conditions
        for condition in conditions:
            if condition in self.condition_modifications:
                mods = self.condition_modifications[condition]
                
                # Add condition-specific diet items
                if "diet_additions" in mods:
                    guidance["diet"].extend(mods["diet_additions"])
                
                # Add foods to avoid
                if "foods_to_avoid_additions" in mods:
                    guidance["foods_to_avoid"].extend(mods["foods_to_avoid_additions"])
                
                # Add precautions
                if "special_precautions" in mods:
                    guidance["precautions"].extend(mods["special_precautions"])
                
                # Add special note
                if "note" in mods:
                    guidance["medical_notes"] += f"\n\n{condition.replace('_', ' ').title()}: {mods['note']}"

        # Remove duplicates
        guidance["diet"] = list(set(guidance["diet"]))
        guidance["foods_to_avoid"] = list(set(guidance["foods_to_avoid"]))
        guidance["precautions"] = list(set(guidance["precautions"]))

        return guidance

    def _generate_default_guidance(self, month: int, base: dict) -> dict:
        """Generate default guidance for the month"""
        return {
            "month": month,
            "title": base.get("title", f"गर्भावस्था का {month} महीना"),
            "summary": base.get("summary", f"गर्भावस्था के {month} महीने में आपके स्वास्थ्य की देखभाल महत्वपूर्ण है।"),
            "diet": base.get("diet", []),
            "foods_to_avoid": base.get("foods_to_avoid", ["अत्यधिक मसालेदार खाना", "कच्चा मांस"]),
            "precautions": base.get("precautions", []),
            "exercise": base.get("exercise", "नियमित हल्का व्यायाम करें।"),
            "medical_notes": base.get("medical_notes", "अपने डॉक्टर से नियमित जांच करवाएं।"),
            "warning_signs": base.get("warning_signs", ["असामान्य रक्तस्राव", "तेज दर्द", "बुखार"]),
            "is_personalized": False,
        }


# Singleton instance
_guidance_service: Optional[GuidanceService] = None


def get_guidance_service() -> GuidanceService:
    """Get guidance service instance"""
    global _guidance_service
    if _guidance_service is None:
        _guidance_service = GuidanceService()
    return _guidance_service
