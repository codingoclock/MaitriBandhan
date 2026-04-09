"""
Chatbot Service
Handles chatbot responses using local templates and doctor note context
No external API dependencies - fully offline
"""
import logging
from typing import Optional, List

logger = logging.getLogger(__name__)


class ChatbotService:
    """Service for chatbot with doctor note context integration using local responses"""

    def __init__(self):
        self._setup_response_templates()

    def _setup_response_templates(self):
        """Setup response templates for common questions"""
        
        # Templates indexed by keyword patterns
        self.templates = {
            # Pain-related
            ("दर्द", "pain"): [
                "यदि आपको दर्द हो रहा है, तो कृपया तुरंत अपने डॉक्टर से संपर्क करें। यह महत्वपूर्ण हो सकता है।",
                "दर्द की गंभीरता के आधार पर आपको डॉक्टर से मिलना चाहिए। तीव्र दर्द के लिए तुरंत जाएं।",
            ],
            # Bleeding
            ("खून", "bleeding", "blood"): [
                "यदि आपको असामान्य रक्तस्राव हो रहा है, तो तुरंत डॉक्टर या अस्पताल से मिलें।",
                "गर्भावस्था के दौरान कोई भी रक्तस्राव डॉक्टर को सूचित करना चाहिए।",
            ],
            # Fever
            ("बुखार", "fever", "temperature"): [
                "यदि आपको बुखार है, तो डॉक्टर को तुरंत सूचित करें। पर्याप्त तरल लें और आराम करें।",
                "गर्भावस्था के दौरान बुखार महत्वपूर्ण हो सकता है। डॉक्टर से मिलें।",
            ],
            # Diet/Nutrition
            ("खाना", "diet", "nutrition", "खान-पान"): [
                "स्वस्थ, संतुलित आहार लें। दालें, दूध, फल और सब्जियां शामिल करें।",
                "पर्याप्त प्रोटीन और आयरन लें। अपने डॉक्टर से विशिष्ट आहार सुझाव लें।",
                "मीठा, तेल और मसालेदार खाना कम करें।",
            ],
            # Exercise
            ("व्यायाम", "exercise", "walk", "चलना"): [
                "गर्भावस्था के दौरान हल्का व्यायाम और दैनिक टहलना ठीक है।",
                "भारी व्यायाम से बचें, लेकिन सामान्य गतिविधि जारी रखें।",
                "अपने डॉक्टर से पूछें कि आपके लिए कौन से व्यायाम सुरक्षित हैं।",
            ],
            # Sleep/Rest
            ("नींद", "बिस्तर", "आराम", "sleep", "rest", "bed"): [
                "बायीं ओर करवट लेकर कम से कम 8 घंटे सोएं।",
                "आराम करना गर्भावस्था का महत्वपूर्ण हिस्सा है। पर्याप्त नींद लें।",
                "दिन में थोड़ा आराम भी लाभकारी है।",
            ],
            # Pregnancy months/timeline
            ("महीना", "सप्ताह", "month", "week", "गर्भावस्था", "pregnancy"): [
                "प्रत्येक गर्भावस्था का महीना महत्वपूर्ण है। नियमित जांच जारी रखें।",
                "अपने वर्तमान महीने के लिए विशिष्ट सुझावों के लिए 'मासिक मार्गदर्शन' देखें।",
                "गर्भावस्था के दौरान नियमित जांच अत्यावश्यक है।",
            ],
            # Medicines
            ("दवा", "medicine", "tablet", "गोली", "दवाई"): [
                "डॉक्टर द्वारा निर्धारित सभी दवाएं समय पर लें।",
                "दवा खिड़की के पास रखें और निर्देश मत भूलें।",
                "यदि किसी दवा से समस्या हो, तो डॉक्टर को बताएं।",
            ],
            # Doctor visit/follow-up
            ("डॉक्टर", "चेकअप", "फॉलो अप", "doctor", "checkup", "follow up", "appointment"): [
                "नियमित जांच बहुत महत्वपूर्ण है। अपनी निर्धारित तारीखों को न भूलें।",
                "सभी परीक्षण करवाएं जो डॉक्टर सुझाएं।",
                "किसी भी चिंता के बारे में अपने डॉक्टर से बात करें।",
            ],
        }

        # Condition-specific responses
        self.condition_responses = {
            "anemia": "आप खून की कमी से जूझ रही हैं। आयरन युक्त खाना खाएं - दालें, पालक, दूध। नियमित दवा लें।",
            "gestational_diabetes": "आपका ब्लड शुगर नियंत्रण में रखना महत्वपूर्ण है। मीठा कम करें, नियमित व्यायाम करें।",
            "hypertension": "उच्च रक्तचाप का ध्यान रखना मुश्किल है। नमक कम करें, तनाव से बचें, हल्का व्यायाम करें।",
            "thyroid": "थायराइड की दवा नियमित लें। आयोडीन युक्त खाना खाएं और नियमित जांच करवाएं।",
            "infection": "संक्रमण से बचने के लिए स्वच्छता रखना जरूरी है। पानी खूब पिएं और डॉक्टर की दवा लें।",
            "preeclampsia": "यह गंभीर स्थिति है। बिस्तर पर आराम करें, नमक कम करें और नियमित जांच करवाएं।",
        }

    async def get_response(
        self,
        user_id: str,
        message: str,
        doctor_note_context: Optional[dict] = None,
    ) -> dict:
        """
        Get chatbot response with optional doctor note context
        
        Args:
            user_id: User ID
            message: User message
            doctor_note_context: Latest doctor note data (if available)
            
        Returns:
            dict with chatbot response
        """
        try:
            response = self._template_response(message, doctor_note_context)
            
            return {
                "user_id": user_id,
                "message": message,
                "response": response,
                "has_doctor_context": doctor_note_context is not None,
            }

        except Exception as e:
            logger.error(f"Chatbot error: {str(e)}")
            return {
                "user_id": user_id,
                "message": message,
                "response": "मुझे आपके सवाल का जवाब देने में समस्या हुई। कृपया अपने डॉक्टर से पूछें।",
                "has_doctor_context": False,
            }

    def _template_response(
        self, message: str, doctor_note_context: Optional[dict]
    ) -> str:
        """Generate response using templates and doctor note context"""
        
        message_lower = message.lower()

        # Check for condition-specific context first
        if doctor_note_context:
            conditions = doctor_note_context.get("conditions", [])
            
            # If user message matches a condition-related keyword, provide condition-specific response
            for condition in conditions:
                if condition in self.condition_responses:
                    # Check if user is asking about a general topic
                    if any(word in message_lower for word in ["क्या", "कैसे", "what", "how", "why", "क्यों"]):
                        return self.condition_responses[condition]

        # Match against templates
        for keywords, responses in self.templates.items():
            for keyword in keywords:
                if keyword in message_lower:
                    # Return appropriate response based on context
                    if doctor_note_context and doctor_note_context.get("conditions"):
                        # Customize response with doctor context
                        response = responses[0]
                        conditions = doctor_note_context.get("conditions", [])
                        if conditions:
                            response += f" आपकी स्त्री रोग विशेषज्ञ ने {', '.join(conditions)} का उल्लेख किया है, तो इसे ध्यान में रखें।"
                        return response
                    else:
                        return responses[0]

        # If no template matched, provide context-aware or generic response
        if doctor_note_context and doctor_note_context.get("conditions"):
            conditions = doctor_note_context.get("conditions", [])
            generic = f"आपकी स्थिति {', '.join(conditions)} से संबंधित है। "
        else:
            generic = "गर्भावस्था के दौरान स्वास्थ्य बहुत महत्वपूर्ण है। "

        generic += "कृपया अपने डॉक्टर से अधिक विशिष्ट सलाह लें।"
        return generic

    def _add_condition_context(self, response: str, conditions: List[str]) -> str:
        """Add condition-specific context to response"""
        if not conditions:
            return response
        
        condition_names = {
            "anemia": "खून की कमी",
            "gestational_diabetes": "गर्भावधि शुगर",
            "hypertension": "उच्च रक्तचाप",
            "thyroid": "थायराइड समस्या",
            "infection": "संक्रमण",
            "preeclampsia": "प्रीक्लेम्पसिया",
        }
        
        detected_names = [condition_names.get(c, c) for c in conditions]
        
        return (
            response + f"\n\n"
            f"आपके चिकित्सक ने {', '.join(detected_names)} की पहचान की है। "
            f"इस संदर्भ में उपरोक्त सुझावों का पालन करें और नियमित जांच करवाते रहें।"
        )


# Singleton instance
_chatbot_service: Optional[ChatbotService] = None


def get_chatbot_service() -> ChatbotService:
    """Get chatbot service instance"""
    global _chatbot_service
    if _chatbot_service is None:
        _chatbot_service = ChatbotService()
    return _chatbot_service
