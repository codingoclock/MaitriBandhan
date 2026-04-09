# 📊 Doctor's Note Integration - Visual Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  "यात्रा शुरू करें" (Start Journey)                             │
│           ↓                                                      │
│  [Step 1] Personal Info Form                                    │
│  ├─ Name, Age, Pregnancy Month                                 │
│  └─ Location, Phone                                             │
│           ↓                                                      │
│  [Step 2] Upload Doctor's Note                                 │
│  ├─ Drag & Drop or File Picker                                 │
│  ├─ Formats: JPG, PNG, PDF                                     │
│  └─ Max: 10 MB                                                  │
│           ↓                                                      │
│  [Step 3] View & Store Results                                 │
│  ├─ 🟢 Success Banner                                           │
│  ├─ 📄 AI Summary (Hindi)                                       │
│  ├─ 🏥 Detected Conditions (Badges)                             │
│  ├─ 📖 Raw Text (Collapsible)                                   │
│  ├─ ✓ Instructions (Numbered)                                   │
│  └─ ⚠️ Warnings (Alerts)                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND PROCESSING                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  POST /api/analyze-doctor-note                                 │
│  ├─ Receive: file + patientName + pregnancyMonth              │
│  │                                                              │
│  ├─ STEP 1: Extract Raw Text                                   │
│  │  └─ GPT-4V Vision API                                       │
│  │     → Read handwritten text                                 │
│  │     → Capture unclear portions                              │
│  │     → Return full transcription                             │
│  │                                                              │
│  ├─ STEP 2: Detect Conditions                                  │
│  │  └─ conditionDetector.ts                                    │
│  │     → Analyze raw text                                      │
│  │     → Match 12+ condition patterns                          │
│  │     → Return condition array                                │
│  │                                                              │
│  ├─ STEP 3: Summarize & Extract                                │
│  │  └─ GPT-4V Vision API                                       │
│  │     → Create Hindi summary                                  │
│  │     → Extract instructions                                  │
│  │     → Extract warnings                                      │
│  │                                                              │
│  └─ Return Response:                                            │
│     {                                                           │
│       rawText: "extracted...",                                 │
│       summary: "सारांश...",                                    │
│       instructions: [list],                                    │
│       warnings: [list],                                        │
│       conditions: ["diabetes", "anemia"],                      │
│       fileName: "...",                                         │
│       uploadedAt: "2026-04-09T..."                             │
│     }                                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  FRONTEND STORAGE & USAGE                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ localStorage (Client-Side)                               │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ mb_doctor_notes: {                                       │  │
│  │   "note_123456": {                                       │  │
│  │     rawText: "...",                                      │  │
│  │     summary: "...",                                      │  │
│  │     instructions: [...],                                 │  │
│  │     warnings: [...],                                     │  │
│  │     conditions: ["diabetes"],                            │  │
│  │     uploadedAt: "2026-04-09T..."                         │  │
│  │   }                                                       │  │
│  │ }                                                        │  │
│  │                                                          │  │
│  │ mb_user_profile: {                                       │  │
│  │   name: "...",                                           │  │
│  │   pregnancyMonth: 5,                                     │  │
│  │   doctorNoteId: "note_123456"  ← Links to note           │  │
│  │ }                                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                         ↓ (accessed by)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Feature Integration                                      │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                          │  │
│  │  1. Chat (chat.tsx)                                      │  │
│  │     └─ getLinkedDoctorNote()                             │  │
│  │        └─ Pass to getRuleBasedResponse()                 │  │
│  │           └─ Enhance responses with doctor context      │  │
│  │                                                          │  │
│  │  2. Monthly Guidance (MonthlyGuidance.tsx)               │  │
│  │     └─ getLinkedDoctorNote()                             │  │
│  │        └─ Check for conditions                           │  │
│  │           └─ Display condition-specific section         │  │
│  │                                                          │  │
│  │  3. User Profile                                         │  │
│  │     └─ Stored permanently                                │  │
│  │        └─ Survives browser restart                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Sequence Diagram

```
User              Frontend             Backend          Storage
 │                  │                    │                 │
 ├─ Upload file ──→ │                    │                 │
 │                  │                    │                 │
 │                  ├─ POST request ────→│                 │
 │                  │  (file + metadata) │                 │
 │                  │                    │                 │
 │                  │                    ├─ Extract text ─→│(temp)
 │                  │                    │                 │
 │                  │                    ├─ Detect conds ─→│(analyze)
 │                  │                    │                 │
 │                  │                    ├─ Summarize ───→│(analyze)
 │                  │                    │                 │
 │                  │      Response ←────┤                 │
 │                  │  (full result)     │                 │
 │                  │                    │                 │
 │  Show loading    │                    │                 │
 │  "Reading..." ←──┤                    │                 │
 │                  │                    │                 │
 │  Show results ←──┤                    │                 │
 │                  │                    │                 │
 │                  ├─ saveDoctorNote ────────────────────→│save
 │                  │                    │                 │
 │                  ├─ linkToProfile ─────────────────────→│save
 │                  │                    │                 │
 │  Data persisted! │                    │                 │
 │                  │                    │                 │
 └──────────────────┴────────────────────┴─────────────────┘

Later (Chat Page):
 │                  │
 │ Ask question ───→│
 │                  │
 │                  ├─ getLinkedDoctorNote() ────────────→│read
 │                  │                    │                 │
 │                  │                    ├─ getRuleBasedResponse(doctorNote)
 │                  │
 │  Enhanced ←──────┤
 │  response       │
 │                  │
 └──────────────────┘

Later (Monthly Guidance):
 │                  │
 │ View guidance ──→│
 │                  │
 │                  ├─ getLinkedDoctorNote() ────────────→│read
 │                  │                    │                 │
 │                  │                    ├─ Detect conditions
 │                  │                    │
 │                  │                    ├─ Get month-specific advice
 │                  │
 │ Show condition ←─┤
 │ advice section   │
 │                  │
 └──────────────────┘
```

---

## API Response Structure

```typescript
// REQUEST
POST /api/analyze-doctor-note
Content-Type: multipart/form-data

{
  file: [binary JPG/PNG/PDF],
  patientName: "राधा",
  pregnancyMonth: "5"
}

// RESPONSE (200 OK)
{
  "rawText": "रक्त शर्करा 150 mg/dL\n" +
             "दवा: मेटफॉर्मिन 500mg x 2 दिन में\n" +
             "[unclear] हर 2 हफ्ते में jach करवाएं...",
             
  "summary": "आपके डॉक्टर ने बताया है कि आपको डायबिटीज है। " +
             "आपको दवा लेनी है और नियमित जांच करवानी है।",
             
  "instructions": [
    "रोज़ दवा लें — मेटफॉर्मिन 500mg दिन में 2 बार",
    "हर 2 हफ्ते में ब्लड शुगर की जांच करवाएं"
  ],
  
  "warnings": [
    "अगर ब्लड शुगर 250 से ज़्यादा हो तो डॉक्टर से संपर्क करें"
  ],
  
  "conditions": [
    "diabetes"
  ],
  
  "fileName": "doctors_note.jpg",
  "uploadedAt": "2026-04-09T15:30:45.123Z"
}

// ERROR RESPONSE (503/500)
{
  "error": "API key not configured. Please add OPENAI_API_KEY."
}
```

---

## Component Interaction Map

```
┌─────────────────────────────────────────────────────────┐
│                  INDEX.TSX (Home)                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Navigate to Journey]                                  │
│           │                                              │
│           ↓                                              │
│  ┌──────────────────────────────────────────────┐       │
│  │  JOURNEY.TSX (Registration)                  │       │
│  ├──────────────────────────────────────────────┤       │
│  │ 1. Form (name, age, month)                   │       │
│  │    ├─ imports: none                          │       │
│  │    └─ state: form data                       │       │
│  │                                              │       │
│  │ 2. Upload                                    │       │
│  │    ├─ imports: none                          │       │
│  │    └─ calls: POST /api/analyze-doctor-note   │       │
│  │                                              │       │
│  │ 3. Results                                   │       │
│  │    ├─ imports: saveDoctorNote                │       │
│  │    │           linkDoctorNoteToProfile       │       │
│  │    └─ state: analysis result                 │       │
│  │                                              │       │
│  │ displays: 6 sections                         │       │
│  └──────────────────────────────────────────────┘       │
│                      │                                   │
│                      ├─→ saves to localStorage           │
│                      └─→ links to profile                │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Navigate to Chat]                                     │
│           │                                              │
│           ↓                                              │
│  ┌──────────────────────────────────────────────┐       │
│  │  CHAT.TSX                                    │       │
│  ├──────────────────────────────────────────────┤       │
│  │ imports: getRuleBasedResponse                │       │
│  │          getLinkedDoctorNote      [NEW]      │       │
│  │                                              │       │
│  │ sendMessage():                               │       │
│  │   ├─ getLinkedDoctorNote()                   │       │
│  │   ├─ getRuleBasedResponse(msg, lang, note)   │       │
│  │   └─ display response                        │       │
│  │                                              │       │
│  │ result: personalized responses               │       │
│  └──────────────────────────────────────────────┘       │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Navigate to Home → Monthly Guidance]                  │
│           │                                              │
│           ↓                                              │
│  ┌──────────────────────────────────────────────┐       │
│  │  MONTHLYGUIDANCE.TSX                         │       │
│  ├──────────────────────────────────────────────┤       │
│  │ imports: getLinkedDoctorNote      [NEW]      │       │
│  │          getConditionName         [NEW]      │       │
│  │          getConditionSpecificAdvice [NEW]    │       │
│  │                                              │       │
│  │ useEffect:                                   │       │
│  │   └─ getLinkedDoctorNote()                   │       │
│  │                                              │       │
│  │ render:                                      │       │
│  │   ├─ Standard monthly guidance               │       │
│  │   └─ [NEW] Condition-specific section        │       │
│  │      └─ Only if doctorNote exists            │       │
│  │                                              │       │
│  │ result: personalized guidance                │       │
│  └──────────────────────────────────────────────┘       │
│                                                         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                  BACKEND COMPONENTS                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  POST.TS                                                │
│  ├─ Step 1: GPT-4V extract raw text                     │
│  ├─ Step 2: detectConditions(rawText)                   │
│  └─ Step 3: GPT-4V summarize & extract                  │
│                                                         │
│  LIBRARY UTILITIES                                      │
│  ├─ conditionDetector.ts                               │
│  │  ├─ detectConditions()                              │
│  │  ├─ getConditionName()                              │
│  │  └─ getConditionSpecificAdvice()                    │
│  │                                                      │
│  ├─ doctorNoteStorage.ts                               │
│  │  ├─ saveDoctorNote()                                │
│  │  ├─ getLatestDoctorNote()                           │
│  │  ├─ getLinkedDoctorNote()                           │
│  │  └─ linkDoctorNoteToProfile()                       │
│  │                                                      │
│  └─ chatResponses.ts                                    │
│     ├─ getRuleBasedResponse() [ENHANCED]               │
│     └─ enhanceResponseWithDoctorContext()              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## File Dependencies

```
journey.tsx
├─ imports: doctorNoteStorage
│  ├─ saveDoctorNote()
│  └─ linkDoctorNoteToProfile()
│
├─ uses: POST /api/analyze-doctor-note
│
└─ stores: DoctorNote in localStorage

chat.tsx
├─ imports: doctorNoteStorage
│  └─ getLinkedDoctorNote()
│
├─ imports: chatResponses
│  └─ getRuleBasedResponse() [enhanced]
│
└─ retrieves: DoctorNote from localStorage

MonthlyGuidance.tsx
├─ imports: doctorNoteStorage
│  └─ getLinkedDoctorNote()
│
├─ imports: conditionDetector
│  ├─ getConditionName()
│  └─ getConditionSpecificAdvice()
│
└─ retrieves: DoctorNote from localStorage

chatResponses.ts [ENHANCED]
├─ new import: doctorNoteStorage (DoctorNote type)
├─ new parameter: doctorNote?: DoctorNote
├─ new function: enhanceResponseWithDoctorContext()
└─ backward compatible: works without doctorNote

POST.ts [ENHANCED]
├─ new import: conditionDetector
│  └─ detectConditions()
└─ new response fields:
   ├─ rawText
   ├─ conditions
   ├─ fileName
   └─ uploadedAt

conditionDetector.ts [NEW]
├─ exports: detectConditions()
├─ exports: getConditionName()
└─ exports: getConditionSpecificAdvice()

doctorNoteStorage.ts [NEW]
├─ exports: DoctorNote interface
├─ exports: saveDoctorNote()
├─ exports: getLatestDoctorNote()
├─ exports: getLinkedDoctorNote()
└─ exports: linkDoctorNoteToProfile()
```

---

## Timeline & Deployment

### ✅ Completed (April 9, 2026)
- [x] Core functionality implemented
- [x] TypeScript types defined
- [x] Error handling added
- [x] UI/UX designed
- [x] Build verified
- [x] Documentation written

### 🔄 Next Phase (To Do)
- [ ] QA Testing
- [ ] User Feedback
- [ ] Performance Optimization
- [ ] Staging Deployment
- [ ] Production Rollout

---

**Ready for Testing & Deployment** ✅
