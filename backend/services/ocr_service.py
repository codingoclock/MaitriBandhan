"""
OCR Service for extracting handwritten text from doctor notes
Uses open-source libraries: Tesseract + EasyOCR
No external API dependencies - fully offline
"""
import os
from typing import Tuple, Optional
import logging
from PIL import Image
import io

logger = logging.getLogger(__name__)


class OCRService:
    """Service for OCR operations using open-source libraries"""

    def __init__(self):
        self.tesseract_available = False
        self.easyocr_available = False
        self._check_dependencies()

    def _check_dependencies(self):
        """Check which OCR libraries are available"""
        try:
            import pytesseract
            self.tesseract_available = True
            logger.info("Tesseract OCR available")
        except ImportError:
            logger.warning("pytesseract not available - install with: pip install pytesseract")

        try:
            import easyocr
            self.easyocr_available = True
            logger.info("EasyOCR available")
        except ImportError:
            logger.info("EasyOCR not available - install with: pip install easyocr")

    async def extract_handwritten_text(self, image_bytes: bytes) -> Tuple[str, int]:
        """
        Extract handwritten text from image using open-source OCR
        
        Args:
            image_bytes: Raw image bytes
            
        Returns:
            Tuple[str, int]: (extracted_text, confidence_score)
        """
        try:
            # Try EasyOCR first (better for handwritten text)
            if self.easyocr_available:
                text, confidence = await self._easyocr_extract(image_bytes)
                if text and confidence > 50:
                    return text, confidence

            # Fall back to Tesseract
            if self.tesseract_available:
                return await self._tesseract_extract(image_bytes)

            # Ultimate fallback
            logger.warning("No OCR libraries available")
            return "", 0

        except Exception as e:
            logger.error(f"OCR extraction failed: {str(e)}")
            return "", 0

    async def _local_fallback_ocr(self, image_bytes: bytes) -> Tuple[str, int]:
        """
        Fallback OCR using pytesseract (requires tesseract-ocr installation)
        Supports mixed Hindi + English text
        """
        try:
            import pytesseract
            from PIL import Image
            import io

            # Load image
            image = Image.open(io.BytesIO(image_bytes))

            # Try to enhance image for better OCR
            image = self._preprocess_image(image)

            # Extract text with Hindi language support
            # Note: Requires Hindi language pack: sudo apt-get install tesseract-ocr-hin
            text = pytesseract.image_to_string(image, lang='hin+eng')

            confidence = 70 if text else 0
            return text, confidence

        except ImportError:
            logger.warning("pytesseract not available. Using basic text extraction.")
            return "", 0
        except Exception as e:
            logger.error(f"Local OCR failed: {str(e)}")
            return "", 0

    async def _easyocr_extract(self, image_bytes: bytes) -> Tuple[str, int]:
        """
        Use EasyOCR for handwritten text detection
        Better accuracy for handwritten + mixed language text
        """
        try:
            import easyocr

            # Load image
            image = Image.open(io.BytesIO(image_bytes))
            image = self._preprocess_image(image)

            # Initialize reader for Hindi + English
            # Use lightweight model for faster processing
            reader = easyocr.Reader(['hi', 'en'], gpu=False, verbose=False)

            # Convert PIL image to array for EasyOCR
            import numpy as np
            image_array = np.array(image)

            # Extract text
            results = reader.readtext(image_array)

            # Combine text and calculate average confidence
            text_parts = []
            confidences = []

            for detection in results:
                text = detection[1]
                confidence = detection[2]
                text_parts.append(text)
                confidences.append(confidence)

            full_text = "\n".join(text_parts)
            avg_confidence = int(sum(confidences) / len(confidences) * 100) if confidences else 0

            logger.info(f"EasyOCR extracted {len(text_parts)} text regions")
            return full_text, avg_confidence

        except Exception as e:
            logger.error(f"EasyOCR extraction failed: {str(e)}")
            return "", 0

    async def _tesseract_extract(self, image_bytes: bytes) -> Tuple[str, int]:
        """
        Use Tesseract OCR for text extraction
        Open-source, reliable, offline
        """
        try:
            import pytesseract

            # Load image
            image = Image.open(io.BytesIO(image_bytes))
            image = self._preprocess_image(image)

            # Extract text with Hindi language support
            # Requires: apt-get install tesseract-ocr tesseract-ocr-hin
            text = pytesseract.image_to_string(image, lang='hin+eng')

            # Get confidence (simplified - Tesseract doesn't provide per-character confidence easily)
            confidence = 75 if text and len(text.strip()) > 5 else 40

            logger.info(f"Tesseract extracted {len(text)} characters")
            return text, confidence

        except Exception as e:
            logger.error(f"Tesseract extraction failed: {str(e)}")
            return "", 0

    def _preprocess_image(self, image):
        """
        Preprocess image for better OCR results
        - Resize if too small
        - Grayscale
        - Increase contrast
        - Denoise
        """
        try:
            from PIL import ImageEnhance, ImageFilter
            import numpy as np

            # Resize if too small (OCR works better with larger images)
            if image.width < 400 or image.height < 400:
                scale = max(400 / image.width, 400 / image.height)
                new_size = (int(image.width * scale), int(image.height * scale))
                image = image.resize(new_size, Image.Resampling.LANCZOS)

            # Convert to grayscale
            if image.mode != 'L':
                image = image.convert('L')

            # Increase contrast for better text visibility
            enhancer = ImageEnhance.Contrast(image)
            image = enhancer.enhance(1.5)

            # Increase brightness slightly
            enhancer = ImageEnhance.Brightness(image)
            image = enhancer.enhance(1.1)

            # Apply sharpening filter
            image = image.filter(ImageFilter.SHARPEN)

            return image
        except Exception as e:
            logger.warning(f"Image preprocessing failed: {str(e)}")
            return image


# Singleton instance
_ocr_service: Optional['OCRService'] = None


def get_ocr_service() -> OCRService:
    """Get OCR service instance"""
    global _ocr_service
    if _ocr_service is None:
        _ocr_service = OCRService()
    return _ocr_service
