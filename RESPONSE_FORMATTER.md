# Response Formatting Guidelines

## Overview
This document defines how to format responses from the catalog into CSV files. All answers should be properly structured, easy to understand, and follow the guidelines below.

---

## Response Formatting Rules

### 1. **For Step-by-Step Answers**
Use numbered steps with clear descriptions:

```
Question | Answer
---------|--------
[Question Text] | **Step 1:** [First action]<br>**Step 2:** [Second action]<br>**Step 3:** [Third action]
```

### 2. **For Direct Answers**
Use clear, concise language without copy-paste:

```
Question | Answer
---------|--------
[Question Text] | [Clear, formatted answer without raw code blocks]
```

### 3. **For Code-Related Answers**
Include code snippets but format them properly:

```
Question | Answer
---------|--------
[Question Text] | **Solution:**<br>`code example`<br>**Explanation:** Why this works
```

### 4. **For Configuration Answers**
Use structured bullet points:

```
Question | Answer
---------|--------
[Question Text] | • **Setting 1:** Value/Description<br>• **Setting 2:** Value/Description<br>• **Setting 3:** Value/Description
```

---

## Example Response Format

### ❌ BAD (Raw Copy-Paste)
```
Question: How to configure TypeScript?
Answer: tsconfig.json configuration options are as follows: {"compilerOptions": {"target": "ES2020", "module": "commonjs"...
```

### ✅ GOOD (Properly Formatted)
```
Question: How to configure TypeScript?
Answer: 
**Step 1:** Create a tsconfig.json file in your project root
**Step 2:** Configure compiler options (target language, module system)
**Step 3:** Set output directory and strict mode settings
**Step 4:** Save and run `tsc` to compile

Key settings:
• **target:** ES2020 (JavaScript version)
• **module:** commonjs (Module system)
• **strict:** true (Enable strict type checking)
```

---

## For Your Repository (ziyaulharmayn-app)

### Languages Used
- **TypeScript:** 63.6% (Primary language)
- **Python:** 34.2% (Backend/Scripting)
- **Other:** 2.2% (Configuration, docs)

### Question Processing Workflow

1. **RECEIVE** → Get the user's question
2. **SEARCH** → Find answer in documentation/catalog
3. **FORMAT** → Structure the answer clearly
4. **DELIVER** → Provide formatted response (NOT raw copy-paste)

---

## CSV Response Template

```csv
"Question Number","Question Text","Formatted Answer","Answer Type","Source"
"Q1","How do I setup the project?","**Step 1:** Clone repository<br>**Step 2:** Install dependencies (npm install)<br>**Step 3:** Configure environment variables<br>**Step 4:** Run development server","Steps","Documentation"
"Q2","What are the main technologies?","• **Frontend:** TypeScript + React<br>• **Backend:** Python<br>• **Deployment:** Vercel","Bullet Points","Repository Info"
```

---

## Key Principles

✓ **Clear & Structured** - Use formatting (bold, steps, bullets)  
✓ **Easy to Understand** - No technical jargon overload  
✓ **No Copy-Paste** - Rephrase for clarity  
✓ **Consistent Format** - Same structure for same answer types  
✓ **Source Attribution** - Reference where answer comes from  

---

## Questions to Ask Before Formatting

1. Is this a step-by-step process? → Use numbered steps
2. Is this a list of items? → Use bullet points
3. Is this a technical concept? → Explain then show example
4. Does this include code? → Format code properly, add explanation
5. Is this configuration? → Use structured settings format

