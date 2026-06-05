# 🌌 Socrates: Your Intelligent Coding Mentor

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Gemini--2.5--Flash-AI-purple?style=for-the-badge&logo=google" alt="Gemini" />
  <img src="https://img.shields.io/badge/Tailwind--CSS-v4-blue?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/TypeScript-Supported-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Web_Speech_API-Enabled-green?style=for-the-badge" alt="Web Speech API" />
</p>

---

## 🔮 What is Socrates?

**Socrates** is not just an autocomplete or a code generator. Inspired by the **Socratic Method**, this application acts as a digital coding mentor. Instead of writing your code for you, it scaffolds custom learning roadmaps based on your project description, reviews your code implementations step-by-step, and uses voice interaction to explain complex concepts, prompting you with guided hints to help *you* solve the problem.

---

## 🗺️ Architectural Flow & Interactive Feedback Loop

To understand how Socrates takes your voice/code inputs and processes them via the Gemini API, inspect the Mermaid sequence diagram below:

```mermaid
sequenceDiagram
    autonumber
    actor User as Student (User)
    participant UI as Next.js Frontend (React)
    participant API as Next.js API Routes (Server)
    participant Gemini as Google Gemini AI (2.5-Flash)
    participant Speech as Web Speech API (Browser)

    User->>UI: Types project description (e.g., "Build a Todo App")
    UI->>API: POST /api/generate-steps (projectDescription)
    API->>Gemini: Request learning steps roadmap (JSON mode)
    Gemini-->>API: Returns structured steps JSON
    API-->>UI: Renders progress timeline steps
    Note over UI, User: Step 1: Initialize code state

    rect rgb(15, 23, 42)
        Note over User, Speech: Interactive Learning Loop
        User->>UI: Submits JavaScript code
        UI->>API: POST /api/analyze-code (userCode, stepTitle)
        API->>Gemini: Evaluates code correctness & asks for feedback
        Gemini-->>API: Returns JSON (isCorrect, explanation, suggestions)
        API-->>UI: Updates UI border (Green/Red glow) & displays feedback
    end

    rect rgb(30, 41, 59)
        Note over User, Speech: Educational Voice Interaction
        User->>UI: Clicks "Explain Concept" (with optional voice question)
        UI->>Speech: SpeechRecognition captures voice question
        UI->>API: POST /api/explain (code + question transcript)
        API->>Gemini: Synthesize explanation using simple analogies
        Gemini-->>API: Returns JSON (explanation)
        API-->>UI: Renders explanation panel
        UI->>Speech: Speaks explanation out loud using speechSynthesis
    end
```

---

## 🎮 Interactive Socrates Sandbox Simulator

*Experience how Socrates responds to students right here in this README! Click the dropdowns below to participate in a guided coding simulation.*

### 🛠️ The Scenario: Creating a JavaScript function to filter even numbers

<details>
<summary><b>1. 🎯 Step Goal: Write a function named <code>getEvens(arr)</code> that filters and returns only even numbers.</b></summary>
<br>

**Your Initial Code Submission:**
```javascript
function getEvens(arr) {
  // Let's write the code here...
  return arr.filter(num => num % 2 === 1);
}
```

*Click below to see how Socrates responds when you check your code.*

<details>
<summary><b>🔍 Click to Run "Check Code"</b></summary>
<br>

> [!WARNING]
> ### ❌ Keep Working!
> **Socrates says:** "It looks like you are close, but you are selecting numbers where the remainder is `1`. This will return odd numbers instead of even numbers! Think about what remainder you get when you divide an even number by 2."
</details>

</details>

<details>
<summary><b>💡 Stuck? Click here to ask Socrates for a Hint!</b></summary>
<br>

Socrates has **4 Progressive Hint Levels** depending on how stuck you are. Click through them to see:

<details>
<summary><b>🟢 Level 1 Hint: Guiding Question</b></summary>
<br>

> **Socrates:** "If you divide the number 4 by 2, what is the remainder? What about 5 divided by 2?"
</details>

<details>
<summary><b>🟡 Level 2 Hint: Conceptual Hint</b></summary>
<br>

> **Socrates:** "The `%` (modulo) operator returns the remainder of a division. For even numbers, division by `2` leaves a remainder of exactly `0`."
</details>

<details>
<summary><b>🟠 Level 3 Hint: Partial Code</b></summary>
<br>

> **Socrates:** "Try changing the condition inside your filter: `num % 2 === ...`"
</details>

<details>
<summary><b>🔴 Level 4 Hint: Full Solution</b></summary>
<br>

> **Socrates:** "Here is the complete solution: `return arr.filter(num => num % 2 === 0);`"
</details>

</details>

<details>
<summary><b>🎉 Submit the Corrected Code</b></summary>
<br>

**Your Corrected Code:**
```javascript
function getEvens(arr) {
  return arr.filter(num => num % 2 === 0);
}
```

*Click below to see the success output.*

<details>
<summary><b>🔍 Click to Run "Check Code"</b></summary>
<br>

> [!NOTE]
> ###  Step Complete!
> **Socrates says:** "Excellent work! You successfully identified that even numbers have a remainder of 0 when divided by 2. Your filter is clean and efficient. Ready for the next step?"
</details>

</details>

---

## 🎓 Educational Deep Dives

Let's dissect the core files of the Socrates application to understand how these advanced browser features and API mechanisms function.

### 1. Structured JSON Mode with Google Gemini API
In `src/lib/gemini.ts`, we initialize the Gemini model using the `@google/generative-ai` SDK. By setting `responseMimeType: "application/json"`, we guarantee that the Gemini API yields a valid, parseable JSON block matching the structure defined in our system prompts.

```typescript
const generationConfig = {
  responseMimeType: jsonMode ? "application/json" : "text/plain",
};

const result = await model.generateContent({
  contents: [{ role: 'user', parts: [{ text: prompt }] }],
  generationConfig,
});
```

Our system prompts (found in `src/lib/prompts.ts`) contain precise templates instructing the model on the exact keys it must return:
```typescript
export const CODE_ANALYSIS_PROMPT = `
Analyze the user's code for correctness.
Return JSON format:
{
  "errors": ["list of strings"],
  "explanation": "detailed analysis",
  "suggestions": ["how to fix"],
  "isCorrect": boolean,
  "feedback": "short message"
}
`;
```

---

### 2. Dual-Engine Web Speech System
Socrates uses the browser's native capabilities to listen and speak. This is handled dynamically inside `src/hooks/use-voice.ts`.

#### A. Speech-to-Text (SpeechRecognition)
When you hold the microphone icon, the hook initializes the browser's audio recognizer:
* We configure it to capture single phrases (`continuous = false`) and return results when finished speaking (`interimResults = false`).

```typescript
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognitionRef.current = new SpeechRecognition();
  recognitionRef.current.onresult = (event: any) => {
    const transcriptValue = event.results[event.resultIndex][0].transcript;
    setTranscript(transcriptValue);
    setIsListening(false);
  };
}
```

#### B. Text-to-Speech (speechSynthesis)
When Socrates gives an explanation, it calls `speak()`, instructing the browser to speak the answer out loud using the speech synthesizer:
* `speechSynthesis.cancel()` ensures any current spoken explanations are stopped instantly when the user requests a new explanation.

```typescript
const speak = (text: string) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Mute ongoing audio
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};
```

---

### 3. Kinetic Animation Engine (Framer Motion)
The glowing orb at the center of the homepage (`src/components/AICoreOrb.tsx`) visualizes Socrates' cognitive load:
* It overlays three overlapping gradient spheres.
* When active (`isPulsing = true`), it scales and fades dynamically to give the user immediate visual feedback that the AI model is executing or listening.

```typescript
export const AICoreOrb = ({ isPulsing = false }) => {
  return (
    <div className="relative w-32 h-32 mx-auto">
      {/* Background Glow Sphere */}
      <motion.div
        className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
        animate={{
          scale: isPulsing ? [1, 1.25, 1] : 1,
          rotate: 360,
        }}
        transition={{
          scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
        }}
        style={{ filter: 'blur(20px)', opacity: isPulsing ? 0.8 : 0.6 }}
      />
      {/* Foreground Orb Core */}
      <motion.div
        className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400"
        animate={{ scale: isPulsing ? [1, 1.15, 1] : 1 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ filter: 'blur(10px)', opacity: isPulsing ? 0.9 : 0.8 }}
      />
    </div>
  );
};
```

---

### 4. Workspace Persistence System
Coding sessions require durability. In `src/lib/persistence.ts`, Socrates implements workspace auto-saves:
* Every time a state dependency updates (`code`, `activeStepIndex`, `steps`), the React hook triggers a save to `localStorage`.
* When the app mounts, it loads the saved state. If you accidentally hit refresh, your coding session is fully restored!

```typescript
// Auto-saves state on change
useEffect(() => {
  if (showWorkspace) {
    saveWorkspaceState({ projectDescription, steps, activeStepIndex, code });
  }
}, [projectDescription, steps, activeStepIndex, code, showWorkspace]);
```

---

## 🧠 Interactive Knowledge Check

*Let's test what you learned about the codebase and web browser mechanics! Click on a question below to see if you get it correct.*

### 📝 Question 1: How does Socrates prevent JSON parsing crashes when using the Gemini API?
<details>
<summary><b>👀 Reveal Answer & Explanation</b></summary>
<br>

> **Answer:** By setting `responseMimeType: "application/json"` in the Gemini Generation Config, the API engine forces the model to structure the response as valid JSON syntax. This prevents raw Markdown text wrapper blocks (like ` ```json `) from breaking `JSON.parse()`.
</details>

---

### 📝 Question 2: Why do we call `speechSynthesis.cancel()` right before speaking an explanation?
<details>
<summary><b>👀 Reveal Answer & Explanation</b></summary>
<br>

> **Answer:** In browser environments, the Speech Synthesis queue is FIFO (First-In, First-Out). If a user triggers multiple explanation events, the voice statements would stack and overlap, or play consecutively for minutes. Calling `.cancel()` clears the buffer queue, immediately muting the active voice before speaking the fresh explanation.
</details>

---

### 📝 Question 3: How is syntax highlighting performed in the interactive code editor?
<details>
<summary><b>👀 Reveal Answer & Explanation</b></summary>
<br>

> **Answer:** Socrates integrates `react-simple-code-editor` alongside `Prism.js`. The editor triggers the highlight prop callback on input, executing `Prism.highlight(code, Prism.languages.javascript, 'javascript')` to style syntax elements dynamically.
</details>

---

## 🚀 Getting Started

Follow these steps to spin up Socrates on your local machine:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org) (v18.x or higher) installed.

### 2. Install Dependencies
Clone the repository and run:
```bash
npm install
```

### 3. Configure API Key
Create a `.env.local` file in the root directory and append your Google Gemini API Key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
> **Note:** You can obtain a free API key from Google AI Studio.

### 4. Run Development Server
Start the Next.js Turbo dev server:
```bash
npm run dev
```

Open your browser and navigate to `http://localhost:3000` to interact with Socrates.

---

## 📖 Socratic Coding Philosophy
Socrates is built on the tenet that:
> *"I cannot teach anybody anything. I can only make them think."* — Socrates

By refusing to give simple copy-paste code blocks on your first try, you build the pathways for muscle memory, syntax understanding, and debugging confidence. Enjoy your guided coding journey! 🌌
