import { initWorkspace, openCase, openDemo, openContradictionDemo, openShared, resumeSaved, savedCaseRef, forgetCase, hasCase,
  render as renderWorkspace, isOpen as workspaceOpen, draftAvailable, resumeDraft } from "./workspace.js";
import * as W from "./engine/workspace.js";
import { initGuide, renderGuide, renderCalc, heroScenes } from "./guide.js";
import { initRecoveryScene } from "./hero_fx.js?v=press2";
import { initScam, renderScam } from "./scam.js";
import { initShelf, renderShelf } from "./shelf.js";
import { initStage } from "./stage.js?v=press2";

/* English first. The language choice is persisted in this browser only.
   Engine outputs stay canonical; only their presentation is translated. */
const STORAGE_KEY = "wapas-language";
const SIZE_KEY = "wapas-big-text";

const languageLabels = { en: "Choose language", hi: "भाषा चुनें", mr: "भाषा निवडा", kn: "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ" };
const I18N = {
  mr: {
    "landing.category": "UPI आणि कार्ड फसवणूक",
    "landing.h1": "पैसे गेले?",
    "landing.h1.end": "इथून सुरुवात करा.",
    "landing.lede": "तुमच्या खात्यातून पैसे कसे गेले ते सांगा. बँकेकडे तक्रार करण्यासाठी, पुरावे जपण्यासाठी आणि किती रक्कम परत मिळू शकते हे समजून घेण्यासाठी आम्ही मदत करू.",
    "landing.cta.guide": "काय घडलं ते सांगा",
    "landing.cta.form": "फॉर्म भरा",
    "nav.start": "पैसे परत मिळवण्याची प्रक्रिया सुरू करा",
    "nav.how": "हे कसे काम करते",
    "nav.check": "संदेश तपासा",
    "nav.faq": "प्रश्न",
    "nav.privacy": "गोपनीयता"
  },
  kn: {
    "landing.category": "UPI ಮತ್ತು ಕಾರ್ಡ್ ವಂಚನೆ",
    "landing.h1": "ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದೀರಾ?",
    "landing.h1.end": "ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭಿಸಿ.",
    "landing.lede": "ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೇಗೆ ಹೋಯಿತು ಎಂದು ತಿಳಿಸಿ. ಬ್ಯಾಂಕಿಗೆ ದೂರು ನೀಡಲು, ಪುರಾವೆಗಳನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲು ಮತ್ತು ಎಷ್ಟು ಹಣ ವಾಪಸ್ ಸಿಗಬಹುದು ಎಂದು ತಿಳಿದುಕೊಳ್ಳಲು ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.",
    "landing.cta.guide": "ಏನಾಯಿತು ಎಂದು ತಿಳಿಸಿ",
    "landing.cta.form": "ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ",
    "nav.start": "ಹಣ ಹಿಂಪಡೆಯುವ ಪ್ರಕ್ರಿಯೆ ಪ್ರಾರಂಭಿಸಿ",
    "nav.how": "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    "nav.check": "ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ",
    "nav.faq": "ಪ್ರಶ್ನೆಗಳು",
    "nav.privacy": "ಗೌಪ್ಯತೆ"
  },
  en: {
    "common.skip": "Skip to content",
    "common.synthetic": "Synthetic demo",
    "brand.tag": "recovery companion",
    "header.privacy": "Rule-based guidance",
    "lang.switch": "हिन्दी",
    "lang.aria": "Switch to Hindi",
    "size.on": "Bigger text",
    "size.off": "Normal text size",

    "nav.how": "How it works",
    "nav.check": "Check a message",
    "nav.why": "Why Wapas",
    "nav.rights": "Your case",
    "nav.tests": "Rule tests",
    "nav.start": "Start recovery",
    "nav.act": "Start",
    "nav.gaps": "Evidence",
    "nav.packet": "Packet",
    "nav.privacy": "Privacy",

    "desk.eyebrow": "Wapas + your bank",
    "nav.faq": "Questions",
    "quick.call": "Call 1930",
    "cmp.eyebrow": "Why use Wapas too",
    "cmp.title": "What your bank does, and what Wapas adds.",
    "cmp.lede": "Keep calling your bank. Wapas doesn’t replace it. It fills the gaps the bank won’t fill for you.",
    "cmp.colBank": "Your bank",
    "cmp.colWapas": "With Wapas",
    "cmp.bank.1": "Blocks your card and UPI",
    "cmp.wapas.1": "A checklist so you don’t miss a step in the first hour",
    "cmp.bank.2": "Registers your complaint",
    "cmp.wapas.2": "Tells you what to say on the call, in English or Hindi",
    "cmp.bank.3": "Investigates the debit",
    "cmp.wapas.3": "Shows what you could get back under RBI rules, with the paragraph",
    "cmp.bank.4": "Sends you a decision",
    "cmp.wapas.4": "Checks that reply against what RBI says it must contain",
    "cmp.bank.5": "Keeps its own records",
    "cmp.wapas.5": "Gives you an evidence list and a case packet you can print",
    "cmp.bank.6": "Not part of its job",
    "cmp.wapas.6": "Flags fake “recovery agent” and police calls that come after",
    "faq.eyebrow": "Straight answers",
    "faq.title": "Questions people ask first",
    "faq.q1": "Is Wapas a bank or a government service?",
    "faq.a1": "No. Wapas is an independent guide. Your bank decides your complaint, and 1930 and cybercrime.gov.in take the police report. Wapas helps you prepare for both.",
    "faq.q2": "What should I do first?",
    "faq.a2": "Block your card and UPI in your bank app, call 1930, and report the debit to your bank. Keep every SMS and screenshot. Then come back here to build your case.",
    "faq.q3": "Will I get my money back?",
    "faq.a3": "Nobody can promise that, and Wapas never will. If someone else took the money and you report it quickly, RBI rules say you may lose nothing. The longer you wait, the less you can claim.",
    "faq.q4": "Will Wapas ever ask for my OTP, PIN or password?",
    "faq.a4": "Never. Not Wapas, not your bank, not the police. Anyone who asks for them is trying to take more money.",
    "faq.q5": "Where does my information go?",
    "faq.a5": "Screenshots are read on your phone and never uploaded. Typed messages go to our server only to pick out the amount, date and reference. A case is stored only if you choose “Save case securely”.",
    "faq.q6": "The bank rejected my complaint. What now?",
    "faq.a6": "Paste the bank’s reply into Wapas. It checks the reply against what RBI says the bank must tell you, then drafts your next letter, including when to go to the RBI Ombudsman.",
    "desk.why": "The bank handles the payment. Wapas helps you build the case.",
    "desk.whyText": "Call your bank using the number in its app or on your card. Your bank can block further payments and investigate the debit. Wapas helps you prepare for that call, keep the evidence together and work out what to do after the bank replies.",
    "desk.seeCase": "See a sample case →",
    "desk.callTitle": "What to say to your bank",
    "desk.reason": "What happened?",
    "desk.unknown": "I don’t recognise a debit",
    "desk.tricked": "I was tricked into paying",
    "desk.follow": "I’m following up on a complaint",
    "desk.notes": "Add notes from the call",
    "desk.ref": "Bank complaint number (optional)",
    "desk.next": "When did they say to follow up?",
    "desk.local": "These notes stay in this tab until you download or copy them. Leave out account numbers, PINs and passwords.",
    "desk.copy": "Copy call sheet",
    "desk.download": "Download .txt",
    "desk.footerIntro": "Help with UPI and card fraud, in English and Hindi.",
    "desk.tools": "Recovery tools",
    "desk.callSheet": "Prepare for a bank call",
    "desk.help": "Report fraud",
    "desk.independent": "Wapas is an independent guide. Your bank handles your complaint.",
    "desk.top": "Back to top ↑",
    "desk.script.unknown": "I don’t recognise a debit on my account. Please help me secure the account and register a dispute. Which transaction details do you need? Please give me the complaint number and tell me when to follow up.",
    "desk.script.tricked": "I made a payment because someone misled me. Please record it as fraud and check whether the transfer can be stopped or recalled. What proof should I send, and what is my complaint number?",
    "desk.script.follow": "I’m calling about an existing fraud complaint. Could you check its status, confirm which evidence you received and tell me when I should expect a written reply?",
    "desk.copied": "Call sheet copied.",
    "desk.failed": "Copy is unavailable here. Use Download .txt to keep the call sheet.",
    "desk.downloaded": "Call sheet prepared for download.",
    "footer.desc": "A rule-based recovery companion for unauthorised UPI and card transactions. Guidance only — no refund promises and no legal advice.",
    "footer.how": "How it works",
    "footer.tests": "Rule tests",
    "footer.privacy": "Privacy",
    "footer.helpline": "Call 1930",
    "footer.note": "Not a government service. For emergencies, contact your bank and the national helpline first.",

    "step.report": "Report",
    "step.evidence": "Evidence",
    "step.assessment": "Assessment",
    "step.plan": "Recovery plan",
    "step.packet": "Case packet",

    "landing.badge": "For UPI and card fraud",
    "landing.category": "UPI & CARD FRAUD DEFENCE",
    "landing.h1": "Money gone?",
    "landing.h1.end": "Start here.",
    "landing.lede": "Tell us how the money left your account. We’ll help you report it to your bank, save the proof and work out what you could get back.",
    "landing.paper.demo": "Sample receipt",
    "landing.paper.debit": "UPI debit",
    "landing.paper.inspect": "Inspect the receipt",
    "landing.paper.close": "Close detail",
    "landing.paper.reference": "Reference",
    "landing.paper.time": "Time",
    "landing.paper.amount": "Amount",
    "landing.paper.referenceNote": "Keep the transaction reference from your original bank alert. It identifies the payment.",
    "landing.paper.timeNote": "Save the date and time of the debit, and when you received the bank alert.",
    "landing.paper.amountNote": "When you report the debit, use the exact amount shown on your bank statement.",
    "landing.link.estimate": "Estimate your recovery",
    "landing.link.secure": "Secure your account",
    "landing.cta.primary": "Start recovery",
    "landing.cta.guide": "Tell us what happened",
    "landing.cta.form": "Fill in the form",
    "guide.badge": "Guided recovery",
    "guide.lede": "Start with what you remember. We’ll ask for the missing details one at a time.",
    "landing.cta.secondary": "Try a sample case",
    "landing.cta.contradiction": "Compare two versions of a payment",
    "landing.micro": "Rule-based guidance. No refund promises. No legal advice.",
    "landing.scam.title": "Who sent that message?",
    "landing.scam.lede": "Someone called about your refund? Paste their message or type what they said. We’ll point out anything that looks suspicious.",
    "landing.scam.f1": "Police never arrest anyone on a video call.",
    "landing.scam.f2": "No one can get your money back for a fee.",
    "landing.scam.f3": "You never enter a PIN to receive money.",
    "landing.scam.label": "The message, or what the caller said",
    "landing.scam.placeholder": "Paste an SMS or WhatsApp message, or type what the caller told you",
    "landing.scam.check": "Check this message",
    "landing.scam.try": "Or try one:",
    "landing.scam.s1": "A fake police call",
    "landing.scam.s2": "A money-back offer",
    "landing.scam.s3": "A real bank SMS",
    "landing.scam.note": "Checked on your phone. Nothing is sent or saved. Wapas never calls a message safe; it only points out warning signs.",
    "landing.trust.1": "No sign-up, nothing to install",
    "landing.trust.2": "Hindi or English, by voice or text",
    "landing.trust.3": "Your screenshot stays on your phone",
    "landing.facts.title": "Three numbers to know",
    "landing.fact.1": "The national helpline. Call it before anything else.",
    "landing.fact.2": "What you may lose if someone else took the money and you report quickly.",
    "landing.fact.3": "Of a loss up to ₹50,000 that the new compensation can pay back, from 1 January 2027.",
    "landing.emergency.title": "Report the fraud now — before anything else",
    "landing.emergency.desc": "These two steps protect your rights. Wapas is not a government service.",
    "landing.emergency.call": "Call 1930",
    "landing.emergency.report": "File online report",
    "landing.emergency.more": "Report fraud",
    "landing.dial.title": "What changes if you wait?",
    "landing.dial.example": "Example: Money taken without your OTP or PIN",
    "act.didCall": "✓ I called 1930",
    "act.didBlock": "✓ I told the bank",

    "console.title": "Your recovery case",
    "console.status": "Action needed",
    "console.kicker": "Example case · not your data",
    "console.headline": "A clear path, even when the facts are incomplete.",
    "console.step0": "Transaction",
    "console.step1": "Discovered",
    "console.step2": "Reported",
    "console.step3": "Bank reply",
    "console.step4": "Plan",
    "console.amount": "Amount reported",
    "console.date": "Transaction date",
    "console.ref": "Reference",
    "console.bank": "Bank",
    "console.next": "Next best step: report to 1930 and notify your bank today.",
    "console.action.report": "Review report steps",
    "console.action.assessment": "Open synthetic case",
    "bento.stake": "At stake",
    "bento.stakeNote": "2 debits · 26 Nov",
    "bento.clock": "The 5-day clock",
    "bento.clockDay": "Day 2 of 5",
    "bento.clockNote": "Report to 1930 and your bank within 5 days to keep your strongest rights.",
    "bento.rules": "Rules applied",
    "bento.rulesNow": "today",
    "bento.rulesNext": "from 1 Jan",
    "bento.reported": "Reported",
    "bento.bankPending": "Bank — not yet",
    "bento.next": "Next: tell your bank today — it decides how much of the loss is yours",

    "landing.s1.kicker": "Built for this moment",
    "landing.lock.title": "Stop the next debit.",
    "landing.lock.lede": "Before you do anything else, stop the next debit. Tick each one as you finish it.",
    "landing.lock.cardName": "Your debit card",
    "landing.lock.i1": "Block your card and UPI",
    "landing.lock.i1d": "In your bank app, or call the number on the back of your card.",
    "landing.lock.i2": "Call 1930",
    "landing.lock.i2d": "Write down the acknowledgement number they give you.",
    "landing.lock.i3": "Change your UPI PIN and banking password",
    "landing.lock.i3d": "Do it from a phone the scammer never had access to.",
    "landing.lock.i4": "Keep every SMS and screenshot",
    "landing.lock.i4d": "Do not delete anything. Wapas reads them for you.",
    "landing.lock.i5": "Never share an OTP",
    "landing.lock.i5d": "Your bank will never ask for it, not even to send money back.",
    "landing.reply.stamp": "3 gaps",
    "landing.reply.kicker": "When the bank answers",
    "landing.reply.title": "“Not genuine.” Is that enough?",
    "landing.reply.lede": "Paste the bank’s reply. Wapas checks it against what the rules say a reply must contain, and turns every gap into your next letter.",
    "landing.reply.from": "From your bank",
    "landing.reply.quote": "“Your complaint has been examined and the transaction was found to be genuine. The case is closed.”",
    "landing.reply.c1": "Replied in time",
    "landing.reply.c2": "No reason given for the decision",
    "landing.reply.c3": "No proof shared that you approved it",
    "landing.reply.c4": "Nothing said about compensation",
    "landing.reply.next": "Your reply letter is ready",
    "landing.priv.title": "Your screenshot never leaves your phone.",
    "landing.priv.lede": "Choose a screenshot and check the amount, date and reference Wapas reads from it. You can also enter those details yourself.",
    "landing.s1.title": "Clarity first. Confidence next.",
    "landing.s1.lede": "A fraud leaves you with questions, screenshots and deadlines. Wapas turns them into one calm, reviewable case.",
    "feature1.title": "Act in the right order",
    "feature1.desc": "See the emergency steps first, then move into evidence and assessment when you are ready.",
    "feature2.title": "Know what may apply",
    "feature2.desc": "Plain-language outcomes show what depends on timing, fault and evidence — without promising a refund.",
    "feature3.title": "Carry a complete case",
    "feature3.desc": "Build a readable packet with deadlines, supporting evidence and the reasons behind each result.",
    "landing.s2.kicker": "How it works",
    "landing.s2.title": "How to build your case",
    "landing.s2.lede": "You stay in control. Every fact is confirmable and every result is explainable.",
    "step1.title": "Report",
    "step1.desc": "Call 1930 and notify your bank. Record what you did.",
    "step2.title": "Evidence",
    "step2.desc": "Upload a screenshot, enter details, or paste a transaction message.",
    "step3.title": "Assessment",
    "step3.desc": "Move through the timeline to see how reporting dates change possibilities.",
    "step4.title": "Recovery plan",
    "step4.desc": "Get the next action and the evidence that supports it.",
    "step5.title": "Case packet",
    "step5.desc": "Download or print a clear packet with deadlines and citations.",
    "landing.cta.title": "Start with what you know",
    "landing.cta.desc": "You can begin with a single screenshot. Try the synthetic demonstration first if you want to see how it works.",
    "technical.summary": "How the rules are checked",
    "technical.intro": "The main journey stays in plain language. Rule identifiers and source paragraphs remain available here for review; this is not legal advice.",
    "technical.ruleTests": "Open the browser rule tests",

    "intake.badge": "Step 2 · Evidence",
    "intake.h1": "Tell us what happened",
    "intake.lede": "Choose the easiest way to give the details. You can check and edit everything before continuing.",
    "intake.mode.upload": "Read a screenshot",
    "intake.mode.manual": "Enter manually",
    "intake.mode.paste": "Paste text",
    "intake.progressLabel": "Evidence · 0 of 4 checked",
    "intake.manual.title": "Transaction details",
    "intake.manual.desc": "Use the SMS or bank message as your source. You can switch methods at any time.",
    "intake.evidenceKicker": "A / evidence",
    "intake.uploadTitle": "Use your bank screenshot",
    "intake.uploadLede": "The image stays on your device. Browser OCR loads Tesseract.js and reads it locally; a labelled synthetic sample also gives suggestions. You confirm every field.",
    "intake.drop.title": "Drop a screenshot here",
    "intake.drop.desc": "PNG, JPG or WEBP · up to 2 MB · OCR runs in your browser",
    "intake.synthetic": "Try a sample receipt",
    "intake.extract": "Suggest fields",
    "intake.ocr": "OCR the image (on device)",
    "intake.previewTitle": "Your screenshot",
    "intake.notice": "We could not find the bank alert time. Add it if you have it — older cases can depend on it.",
    "intake.pasteKicker": "C / message text",
    "intake.typedTitle": "Paste your bank message",
    "intake.typedLede": "Paste an SMS or bank message. Typed text is sent to the public API only to propose fields; no model or AI decides. You confirm each field. No audio is uploaded.",
    "intake.typedLabel": "Transaction text",
    "intake.typedPlaceholder": "e.g. UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
    "intake.parse": "Suggest fields from text",
    "intake.confirmLabel": "I have checked these facts",
    "intake.footnote": "Rules make the decision. A screenshot stays in this browser; typed text is sent only to the deterministic field parser.",
    "intake.next": "Confirm details and continue",
    "intake.useSample": "Fill a sample case",
    "field.amount": "Amount (₹)",
    "field.date": "Transaction date and time",
    "field.utr": "UTR / reference number",
    "field.alert": "Bank alert time",

    "q.badge": "Step 3 · Your situation",
    "q.title": "Which rules apply to you?",
    "q.lede": "Three short sections. Choose “not sure” and every route stays visible.",
    "q.institution": "1 / institution",
    "q.circumstance": "2 / circumstance",
    "q.history": "3 / history and holder",
    "q.bank": "Bank type",
    "q.account": "Account type",
    "q.unsure": "Not sure",
    "q.fault": "Who was at fault?",
    "q.customer": "I shared an OTP / PIN",
    "q.third": "Third party / bank failure",
    "q.bankFault": "Bank failure",
    "q.unsure2": "Not sure — show all branches",
    "q.holder": "Account holder",
    "q.used": "Claimed 76T compensation before?",
    "q.no": "No",
    "q.yes": "Yes",
    "q.next": "Open my recovery workspace",
    "q.reports": "4 / what you have already done",
    "q.reportsHint": "Leave a field empty if you have not done it yet — Wapas will put it first in your plan.",
    "q.ncrpAt": "Reported to 1930 / cybercrime.gov.in at",
    "q.ack": "14-digit acknowledgement number",
    "q.bankAt": "First told the bank at",
    "q.err.ack": "The acknowledgement number must have exactly 14 digits, or leave it empty.",
    "q.err.future": "A report time cannot be in the future.",
    "intake.err.missing": "Add the amount, the transaction date and time, and the reference number to continue.",
    "intake.err.future": "The transaction time cannot be in the future.",
    "resume.text": "You have a saved recovery case on this device.",
    "pr.back": "Back to my case",
    "console.dateValue": "3 days ago",
    "resume.button": "Resume my case",
    "resume.fail": "The saved case could not be opened. It may have expired.",
    "bank.commercial": "Commercial bank",
    "bank.small_finance": "Small Finance Bank",
    "bank.payments": "Payments Bank",
    "bank.regional_rural": "Regional Rural Bank",
    "bank.urban_coop": "Urban Co-operative Bank",
    "account.savings": "Savings account",
    "account.bsbd": "BSBD / Jan Dhan",
    "account.current_msme": "Current — MSME",
    "account.current_individual_le25l": "Current — individual ≤ ₹25 lakh",
    "account.credit_card_le5l": "Credit card ≤ ₹5 lakh",
    "account.credit_card_gt5l": "Credit card > ₹5 lakh",
    "account.current_other": "Current — other",
    "account.ppi": "Prepaid / wallet",
    "holder.individual": "Individual",
    "holder.sole_proprietor": "Sole proprietor",
    "holder.other": "Other",

    "t.badge": "Step 4 · Assessment",
    "t.title": "What changes when you report",
    "t.lede": "Follow the current case, then explore a hypothetical reporting date. Every change shows its reason.",
    "t.view.current": "Current case",
    "t.view.sim": "What-if simulation",
    "t.ribbonLabel": "Recovery atlas",
    "t.ribbonCue": "The report date is the decisive fact.",
    "t.ribbonCue.sub": "Move it to see the rule result change.",
    "t.reportDay": "I reported on day",
    "t.axisEnd": "limit",
    "t.switch": "View under 2017 rules",
    "t.switchBack": "View under 2027 rules",
    "t.why": "Why? (RBI paragraphs)",
    "t.trace": "Decision trace",
    "t.bank": "Did the bank reply?",
    "t.next": "Next: evidence",
    "milestone.txn": "Transaction",
    "milestone.alert": "Bank alert",
    "milestone.report": "Report",
    "milestone.reply": "Bank reply",
    "milestone.plan": "Plan",
    "t.currentChip": "Current assessment",
    "t.hypotheticalChip": "Hypothetical",
    "t.guarantee": "Based on the facts entered. Not a prediction or a refund guarantee.",
    "t.sim.title": "Before and after",
    "t.sim.desc": "Both results come from the same deterministic engine. Only the report date changes.",
    "t.sim.none": "No rule outcome changes between these two dates.",
    "t.deadlines": "Deadlines",
    "t.actions": "Relevant next actions",
    "t.noActions": "Add the missing facts above to refine the next action.",
    "t.paths": "All remaining paths",
    "t.dayPrefix": "Day",

    "b.badge": "Bank reply",
    "b.title": "Read the reply; the bank decides",
    "b.lede": "Rule-based routing only. It does not promise money; no model runs.",
    "b.incoming": "A / incoming letter",
    "b.text": "What did the bank write?",
    "b.placeholder": "Example: We reject the claim because the OTP was shared.",
    "b.sample": "Fill sample reply",
    "b.analyse": "Classify reply",
    "b.reading": "B / reading",
    "b.next": "Next: evidence",
    "b.empty": "Enter the bank reply or fill the sample first.",
    "b.bankDecides": "The bank makes the final decision; this only shows a next step.",
    "b.deadline": "deadline",
    "b.noDeadline": "no verified deadline",

    "g.badge": "Before filing",
    "g.title": "What is missing?",
    "g.lede": "A blocker must be fixed. A green item strengthens the file.",
    "g.check": "Completeness check",
    "g.blocker": "Fix this before filing",
    "g.important": "Add this to strengthen the case",
    "g.info": "Useful context",
    "g.allSet": "All set — no gaps reported for these facts.",
    "g.next": "Build the case packet",

    "p.badge": "Ready in one tap",
    "p.title": "Case packet",
    "p.lede": "Bank complaint, 1930/NCRP field sheet, timeline and evidence hashes. Download or print to save as PDF.",
    "p.file": "File it",
    "p.notice": "This document is not legal advice.",
    "p.pdf": "Save as PDF / print",
    "p.ics": "Calendar file (.ics)",

    "pr.badge": "Privacy",
    "pr.title": "Where your details go",
    "pr.lede": "Screenshots stay in this browser. If you paste a message, we send its text to our server to pick out the transaction details. Sharing a helper link can create a temporary copy of your case on the server.",
    "pr.statementLabel": "What happens to your data",
    "pr.1": "Screenshot images are never uploaded. Browser OCR loads Tesseract.js from a CDN and reads the image on your device.",
    "pr.2": "Typed Hindi/English text is sent to the public API only to propose fields. No AI model makes the decision; you confirm each field.",
    "pr.3": "A helper link may create a short-lived server session so a trusted person can read the case. Facts stay read-only for them.",
    "pr.4": "Only if you choose “Save case”, your confirmed facts (never screenshots) are stored in Amazon DynamoDB for 30 days, protected by a key kept on your device. Delete them at any time.",
    "pr.reset": "Delete case / reset",
    "pr.tests": "View rule tests",
    "pr.helper": "Helper view (read-only)",
    "helper.banner": "Read-only helper access — you cannot change facts.",

    // Dynamic presentation helpers (not static markup).
    "intake.working": "Checking locally…",
    "intake.noFile": "Choose an image or enter text first.",
    "intake.noModel": "No model is configured; no field was read automatically. Enter the fields below, or use OCR on your device.",
    "intake.syntheticResult": "These suggestions come from a labelled synthetic sample — not OCR/AI. Rules use them only after you confirm.",
    "intake.read": "Text parsed — confirm every field",
    "intake.readFail": "Text parsing unavailable — enter manually",
    "intake.ocrWorking": "OCR is reading the image on this device…",
    "intake.ocrDone": "OCR text — confirm every field",
    "intake.ocrFail": "OCR unavailable — enter manually",
    "intake.suggestions": "Suggestions — confirm each field",
    "intake.confirmFields": "I confirm these fields",
    "intake.fillManually": "Fill in manually",
    "intake.confirmed": "Confirmed. The suggestions are now rule inputs; you can still change them.",
    "intake.referenceOnly": "Payee VPA, bank and app are reference-only; rules do not decide from them.",
    "intake.imageReady": "Image ready on this device. Use Suggest fields or OCR.",
    "intake.previewAlt": "Uploaded screenshot preview",
    "intake.dropHint": "Replace the screenshot",
  },
  hi: {
    "common.skip": "मुख्य सामग्री पर जाएँ",
    "common.synthetic": "नकली डेमो",
    "brand.tag": "रिकवरी साथी",
    "header.privacy": "नियम-आधारित मार्गदर्शन",
    "lang.switch": "English",
    "lang.aria": "Switch to English",
    "size.on": "बड़े अक्षर",
    "size.off": "सामान्य अक्षर",

    "nav.how": "कैसे काम करता है",
    "nav.check": "संदेश जाँचें",
    "nav.why": "वापस क्यों",
    "nav.rights": "आपका केस",
    "nav.tests": "नियम-परीक्षण",
    "nav.start": "रिकवरी शुरू करें",
    "nav.act": "शुरू",
    "nav.gaps": "सबूत",
    "nav.packet": "पैकेट",
    "nav.privacy": "गोपनीयता",

    "desk.eyebrow": "Wapas और आपका बैंक",
    "nav.faq": "सवाल",
    "quick.call": "कॉल 1930",
    "cmp.eyebrow": "Wapas क्यों",
    "cmp.title": "बैंक क्या करता है, और Wapas क्या जोड़ता है।",
    "cmp.lede": "बैंक से बात करते रहें। Wapas उसकी जगह नहीं लेता। जो काम बैंक आपके लिए नहीं करता, वो Wapas करता है।",
    "cmp.colBank": "आपका बैंक",
    "cmp.colWapas": "Wapas के साथ",
    "cmp.bank.1": "कार्ड और UPI बंद करता है",
    "cmp.wapas.1": "एक चेकलिस्ट, ताकि पहले घंटे में कोई कदम न छूटे",
    "cmp.bank.2": "शिकायत दर्ज करता है",
    "cmp.wapas.2": "कॉल पर क्या कहना है, हिंदी या अंग्रेज़ी में बताता है",
    "cmp.bank.3": "कटौती की जाँच करता है",
    "cmp.wapas.3": "RBI नियमों के हिसाब से कितना वापस मिल सकता है, पैराग्राफ़ के साथ दिखाता है",
    "cmp.bank.4": "फ़ैसला भेजता है",
    "cmp.wapas.4": "जाँचता है कि जवाब में वो सब है जो RBI के अनुसार होना चाहिए",
    "cmp.bank.5": "अपना रिकॉर्ड रखता है",
    "cmp.wapas.5": "सबूतों की सूची और प्रिंट करने लायक केस फ़ाइल देता है",
    "cmp.bank.6": "यह उसका काम नहीं",
    "cmp.wapas.6": "बाद में आने वाले नकली “रिकवरी एजेंट” और पुलिस कॉल पहचानता है",
    "faq.eyebrow": "सीधे जवाब",
    "faq.title": "लोग सबसे पहले ये पूछते हैं",
    "faq.q1": "क्या Wapas कोई बैंक या सरकारी सेवा है?",
    "faq.a1": "नहीं। Wapas एक स्वतंत्र गाइड है। शिकायत पर फ़ैसला आपका बैंक करता है, और पुलिस रिपोर्ट 1930 और cybercrime.gov.in पर होती है। Wapas दोनों की तैयारी में मदद करता है।",
    "faq.q2": "सबसे पहले क्या करूँ?",
    "faq.a2": "बैंक ऐप में कार्ड और UPI बंद करें, 1930 पर कॉल करें, और बैंक को कटौती की रिपोर्ट करें। हर SMS और स्क्रीनशॉट रखें। फिर यहाँ आकर अपना केस बनाएँ।",
    "faq.q3": "क्या मेरा पैसा वापस मिलेगा?",
    "faq.a3": "कोई इसका वादा नहीं कर सकता, और Wapas कभी नहीं करेगा। अगर पैसा किसी और ने निकाला और आपने जल्दी रिपोर्ट किया, तो RBI नियमों के अनुसार आपका नुकसान शून्य हो सकता है। जितनी देर करेंगे, दावा उतना कम होगा।",
    "faq.q4": "क्या Wapas कभी मेरा OTP, PIN या पासवर्ड माँगेगा?",
    "faq.a4": "कभी नहीं। न Wapas, न बैंक, न पुलिस। जो भी ये माँगे, वो और पैसे लेने की कोशिश कर रहा है।",
    "faq.q5": "मेरी जानकारी कहाँ जाती है?",
    "faq.a5": "स्क्रीनशॉट आपके फ़ोन पर ही पढ़े जाते हैं, अपलोड नहीं होते। टाइप किया मैसेज सिर्फ़ रकम, तारीख और रेफ़रेंस निकालने के लिए हमारे सर्वर पर जाता है। केस तभी सेव होता है जब आप “केस सुरक्षित सहेजें” चुनें।",
    "faq.q6": "बैंक ने शिकायत खारिज कर दी। अब क्या?",
    "faq.a6": "बैंक का जवाब Wapas में चिपकाएँ। Wapas जाँचता है कि जवाब में वो सब है या नहीं जो RBI के अनुसार बैंक को बताना चाहिए, फिर अगला पत्र तैयार करता है, और बताता है कि RBI लोकपाल के पास कब जाना है।",
    "desk.why": "भुगतान बैंक देखता है। रिपोर्ट तैयार करने में Wapas मदद करता है।",
    "desk.whyText": "बैंक के ऐप या कार्ड पर दिए नंबर पर कॉल करें। बैंक आगे के भुगतान रोक सकता है और कटौती की जाँच कर सकता है। Wapas पर कॉल की तैयारी करें, सबूत सँभालें और बैंक का जवाब मिलने पर अगला कदम देखें।",
    "desk.seeCase": "एक नमूना केस देखें →",
    "desk.callTitle": "बैंक को क्या बताएं",
    "desk.reason": "क्या हुआ?",
    "desk.unknown": "मुझे यह भुगतान याद नहीं",
    "desk.tricked": "मुझसे धोखे से पैसे भिजवाए गए",
    "desk.follow": "मुझे शिकायत की स्थिति जाननी है",
    "desk.notes": "कॉल के नोट लिखें",
    "desk.ref": "बैंक शिकायत नंबर (वैकल्पिक)",
    "desk.next": "बैंक ने दोबारा कब संपर्क करने को कहा?",
    "desk.local": "ये नोट इसी टैब में रहते हैं। इन्हें रखने के लिए डाउनलोड या कॉपी करें। खाता नंबर, PIN या पासवर्ड न लिखें।",
    "desk.copy": "कॉल के नोट कॉपी करें",
    "desk.download": "टेक्स्ट फ़ाइल लें",
    "desk.footerIntro": "UPI और कार्ड से हुई ठगी में मदद, हिंदी और अंग्रेज़ी में।",
    "desk.tools": "मदद के साधन",
    "desk.callSheet": "बैंक कॉल की तैयारी करें",
    "desk.help": "ठगी की रिपोर्ट करें",
    "desk.independent": "Wapas एक स्वतंत्र मार्गदर्शक है। आपकी शिकायत बैंक देखता है।",
    "desk.top": "ऊपर जाएँ ↑",
    "desk.script.unknown": "मेरे खाते से एक ऐसी रकम कटी है जो मुझे याद नहीं। मेरा खाता सुरक्षित करने और शिकायत दर्ज करने में मदद करें। आपको लेन-देन की कौन सी जानकारी चाहिए? कृपया शिकायत नंबर दें और बताएं कि मैं दोबारा कब संपर्क करूँ।",
    "desk.script.tricked": "किसी ने मुझे धोखा देकर भुगतान करवाया। कृपया ठगी की शिकायत दर्ज करें और जाँचें कि क्या भुगतान रोका या वापस मँगाया जा सकता है। मुझे कौन से सबूत भेजने हैं? मेरा शिकायत नंबर क्या है?",
    "desk.script.follow": "मैं ठगी की अपनी शिकायत के बारे में कॉल कर रहा हूँ। कृपया उसकी स्थिति बताएं। आपको कौन से सबूत मिले हैं और मुझे लिखित जवाब कब तक मिलेगा?",
    "desk.copied": "कॉल के नोट कॉपी हो गए।",
    "desk.failed": "यहाँ कॉपी नहीं हो पाया। नोट रखने के लिए टेक्स्ट फ़ाइल डाउनलोड करें।",
    "desk.downloaded": "कॉल के नोट डाउनलोड के लिए तैयार हैं।",
    "footer.desc": "अनधिकृत UPI और कार्ड लेनदेन के लिए नियम-आधारित रिकवरी साथी। केवल मार्गदर्शन — पैसे वापसी का वादा या कानूनी सलाह नहीं।",
    "footer.how": "कैसे काम करता है",
    "footer.tests": "नियम-परीक्षण",
    "footer.privacy": "गोपनीयता",
    "footer.helpline": "1930 पर कॉल करें",
    "footer.note": "यह सरकारी सेवा नहीं है। आपात स्थिति में पहले अपने बैंक और राष्ट्रीय हेल्पलाइन से संपर्क करें।",

    "step.report": "रिपोर्ट",
    "step.evidence": "सबूत",
    "step.assessment": "मूल्यांकन",
    "step.plan": "रिकवरी योजना",
    "step.packet": "केस पैकेट",

    "landing.badge": "UPI और कार्ड धोखाधड़ी के लिए",
    "landing.category": "UPI और कार्ड से ठगी",
    "landing.h1": "पैसे कट गए?",
    "landing.h1.end": "यहाँ से शुरू करें।",
    "landing.lede": "बताइए आपके खाते से पैसे कैसे गए। जानिए बैंक को क्या बताना है, कौन से सबूत रखने हैं और कितनी रकम वापस मिल सकती है।",
    "landing.paper.demo": "नमूना रसीद",
    "landing.paper.debit": "UPI से कटौती",
    "landing.paper.inspect": "रसीद देखें",
    "landing.paper.close": "विवरण बंद करें",
    "landing.paper.reference": "रेफ़रेंस",
    "landing.paper.time": "समय",
    "landing.paper.amount": "रकम",
    "landing.paper.referenceNote": "बैंक के मूल मैसेज में दिया रेफ़रेंस नंबर सहेजें। इससे भुगतान की पहचान होती है।",
    "landing.paper.timeNote": "पैसे कटने की तारीख और समय लिखें। बैंक का मैसेज कब आया, यह भी दर्ज करें।",
    "landing.paper.amountNote": "रिपोर्ट में वही रकम लिखें जो बैंक स्टेटमेंट में इस लेन-देन के लिए दर्ज है।",
    "landing.link.estimate": "वापसी का अनुमान देखें",
    "landing.link.secure": "खाता सुरक्षित करें",
    "landing.cta.primary": "रिकवरी शुरू करें",
    "landing.cta.guide": "बताइए क्या हुआ",
    "landing.cta.form": "फ़ॉर्म भरें",
    "guide.badge": "मार्गदर्शित रिकवरी",
    "guide.lede": "जितना याद है, उतना लिखें। बाकी बातें हम एक-एक करके पूछेंगे।",
    "landing.cta.secondary": "एक नमूना केस देखें",
    "landing.cta.contradiction": "भुगतान की दो अलग जानकारियाँ देखें",
    "landing.micro": "नियम-आधारित मार्गदर्शन। पैसे वापसी का वादा नहीं। कानूनी सलाह नहीं।",
    "landing.scam.title": "मैसेज किसने भेजा?",
    "landing.scam.lede": "रकम लौटाने के बारे में किसी का फ़ोन आया? उनका मैसेज चिपकाएँ या लिखें कि उन्होंने क्या कहा। संदिग्ध बातें यहाँ दिखेंगी।",
    "landing.scam.f1": "पुलिस कभी वीडियो कॉल पर गिरफ़्तार नहीं करती।",
    "landing.scam.f2": "फ़ीस लेकर कोई आपके पैसे वापस नहीं दिला सकता।",
    "landing.scam.f3": "पैसे पाने के लिए कभी PIN नहीं डाला जाता।",
    "landing.scam.label": "संदेश, या कॉल करने वाले ने जो कहा",
    "landing.scam.placeholder": "SMS या WhatsApp संदेश चिपकाएं, या कॉल पर जो कहा गया वो लिखें",
    "landing.scam.check": "यह संदेश जांचें",
    "landing.scam.try": "या कोई उदाहरण आज़माएं:",
    "landing.scam.s1": "नकली पुलिस कॉल",
    "landing.scam.s2": "पैसे वापस दिलाने का ऑफ़र",
    "landing.scam.s3": "बैंक का असली SMS",
    "landing.scam.note": "आपके फ़ोन पर ही जांचा जाता है। कुछ भेजा या सहेजा नहीं जाता। Wapas किसी संदेश को सुरक्षित नहीं बताता; सिर्फ़ चेतावनी के संकेत दिखाता है।",
    "landing.trust.1": "न साइन-अप, न कुछ इंस्टॉल करना",
    "landing.trust.2": "हिंदी या अंग्रेज़ी, बोलकर या लिखकर",
    "landing.trust.3": "आपका स्क्रीनशॉट आपके फ़ोन पर ही रहता है",
    "landing.facts.title": "तीन संख्याएँ जो जाननी चाहिए",
    "landing.fact.1": "राष्ट्रीय हेल्पलाइन। सबसे पहले यहीं कॉल करें।",
    "landing.fact.2": "अगर पैसे किसी और ने लिए और आपने जल्दी रिपोर्ट की, तो आपका नुकसान इतना हो सकता है।",
    "landing.fact.3": "1 जनवरी 2027 से, ₹50,000 तक के नुकसान का इतना हिस्सा नया मुआवज़ा वापस दे सकता है।",
    "landing.emergency.title": "धोखाधड़ी की अभी रिपोर्ट करें — सबसे पहले",
    "landing.emergency.desc": "ये दो कदम आपके अधिकार बचाते हैं। वापस सरकारी सेवा नहीं है।",
    "landing.emergency.call": "1930 पर कॉल करें",
    "landing.emergency.report": "ऑनलाइन रिपोर्ट करें",
    "landing.emergency.more": "रिपोर्ट करें",
    "landing.dial.title": "देर करने से क्या बदलता है?",
    "landing.dial.example": "उदाहरण: आपके OTP या PIN के बिना पैसे गए",
    "act.didCall": "✓ मैंने 1930 पर कॉल किया",
    "act.didBlock": "✓ मैंने बैंक को सूचित किया",

    "console.title": "आपका रिकवरी केस",
    "console.status": "तुरंत कदम ज़रूरी",
    "console.kicker": "उदाहरण केस · आपका डेटा नहीं",
    "console.headline": "अधूरे तथ्यों के बावजूद एक स्पष्ट रास्ता।",
    "console.step0": "लेनदेन",
    "console.step1": "पता चला",
    "console.step2": "रिपोर्ट",
    "console.step3": "बैंक जवाब",
    "console.step4": "योजना",
    "console.amount": "बताई गई राशि",
    "console.date": "लेनदेन की तारीख",
    "console.ref": "संदर्भ",
    "console.bank": "बैंक",
    "console.next": "अगला कदम: 1930 पर रिपोर्ट करें और आज बैंक को सूचित करें।",
    "console.action.report": "रिपोर्ट के कदम देखें",
    "console.action.assessment": "नकली केस खोलें",
    "bento.stake": "दाँव पर",
    "bento.stakeNote": "2 डेबिट · 26 नवंबर",
    "bento.clock": "5 दिन की घड़ी",
    "bento.clockDay": "दिन 2 / 5",
    "bento.clockNote": "सबसे मज़बूत अधिकार बचाने के लिए 5 दिन के अंदर 1930 और बैंक को बताएँ।",
    "bento.rules": "लागू नियम",
    "bento.rulesNow": "आज",
    "bento.rulesNext": "1 जनवरी से",
    "bento.reported": "रिपोर्ट",
    "bento.bankPending": "बैंक — अभी नहीं",
    "bento.next": "अगला कदम: आज बैंक को बताएँ — इसी से तय होता है कि नुकसान कितना आपका है",

    "landing.s1.kicker": "इसी पल के लिए बना",
    "landing.lock.title": "अगली कटौती रोकें।",
    "landing.lock.lede": "कुछ भी करने से पहले, अगली कटौती रोकें। हर काम पूरा होने पर उस पर टिक करें।",
    "landing.lock.cardName": "आपका डेबिट कार्ड",
    "landing.lock.i1": "कार्ड और UPI ब्लॉक करें",
    "landing.lock.i1d": "अपने बैंक ऐप में, या कार्ड के पीछे लिखे नंबर पर कॉल करें।",
    "landing.lock.i2": "1930 पर कॉल करें",
    "landing.lock.i2d": "वे जो पावती नंबर दें, उसे लिख लें।",
    "landing.lock.i3": "UPI PIN और बैंकिंग पासवर्ड बदलें",
    "landing.lock.i3d": "ऐसे फ़ोन से बदलें जो ठग के हाथ कभी नहीं लगा।",
    "landing.lock.i4": "हर SMS और स्क्रीनशॉट रखें",
    "landing.lock.i4d": "कुछ भी डिलीट न करें। Wapas इन्हें आपके लिए पढ़ता है।",
    "landing.lock.i5": "OTP कभी किसी को न बताएँ",
    "landing.lock.i5d": "बैंक कभी OTP नहीं माँगता, पैसे वापस भेजने के लिए भी नहीं।",
    "landing.reply.stamp": "3 कमियाँ",
    "landing.reply.kicker": "जब बैंक जवाब दे",
    "landing.reply.title": "“असली लेन-देन।” क्या इतना काफ़ी है?",
    "landing.reply.lede": "बैंक का जवाब चिपकाएँ। Wapas देखता है कि नियमों के अनुसार जवाब में क्या होना चाहिए, और हर कमी को आपके अगले पत्र में बदल देता है।",
    "landing.reply.from": "आपके बैंक से",
    "landing.reply.quote": "“आपकी शिकायत की जाँच की गई और लेन-देन असली पाया गया। मामला बंद किया जाता है।”",
    "landing.reply.c1": "समय पर जवाब दिया",
    "landing.reply.c2": "फ़ैसले का कोई कारण नहीं बताया",
    "landing.reply.c3": "आपकी मंज़ूरी का कोई सबूत नहीं दिया",
    "landing.reply.c4": "मुआवज़े के बारे में कुछ नहीं कहा",
    "landing.reply.next": "आपका जवाबी पत्र तैयार है",
    "landing.priv.title": "आपका स्क्रीनशॉट आपके फ़ोन से बाहर नहीं जाता।",
    "landing.priv.lede": "स्क्रीनशॉट चुनें और उसमें से पढ़ी गई रकम, तारीख और रेफ़रेंस नंबर जाँचें। चाहें तो ये जानकारी खुद भी भर सकते हैं।",
    "landing.s1.title": "पहले स्पष्टता, फिर भरोसा।",
    "landing.s1.lede": "धोखाधड़ी के बाद सवाल, स्क्रीनशॉट और डेडलाइन बचती हैं। वापस उन्हें एक शांत, जाँचने योग्य केस में बदलता है।",
    "feature1.title": "सही क्रम में काम करें",
    "feature1.desc": "पहले आपात कदम दिखें, फिर तैयार होने पर सबूत और मूल्यांकन।",
    "feature2.title": "जानें क्या लागू हो सकता है",
    "feature2.desc": "सरल भाषा में बताएं कि समय, गलती और सबूत पर क्या निर्भर है — बिना वापसी का वादा किए।",
    "feature3.title": "पूरा केस साथ रखें",
    "feature3.desc": "डेडलाइन, सबूत और हर नतीजे के कारणों के साथ पढ़ने योग्य पैकेट बनाएँ।",
    "landing.s2.kicker": "कैसे काम करता है",
    "landing.s2.title": "अपनी रिपोर्ट कैसे तैयार करें",
    "landing.s2.lede": "आप नियंत्रण में रहते हैं। हर तथ्य जाँचने योग्य और हर नतीजा समझाने योग्य है।",
    "step1.title": "रिपोर्ट",
    "step1.desc": "1930 पर कॉल करें और बैंक को सूचित करें। किए गए कदम दर्ज करें।",
    "step2.title": "सबूत",
    "step2.desc": "स्क्रीनशॉट अपलोड करें, विवरण भरें या लेनदेन संदेश चिपकाएँ।",
    "step3.title": "मूल्यांकन",
    "step3.desc": "समयरेखा पर बढ़ें और देखें कि रिपोर्ट की तारीख से क्या बदलता है।",
    "step4.title": "रिकवरी योजना",
    "step4.desc": "अगला कदम और उसका समर्थन करने वाला सबूत पाएँ।",
    "step5.title": "केस पैकेट",
    "step5.desc": "डेडलाइन और उद्धरणों के साथ स्पष्ट पैकेट डाउनलोड या प्रिंट करें।",
    "landing.cta.title": "जो जानते हैं उसी से शुरू करें",
    "landing.cta.desc": "एक स्क्रीनशॉट से शुरुआत कर सकते हैं। पहले नकली डेमो देखना चाहें तो वही चुनें।",
    "technical.summary": "नियम कैसे जाँचे जाते हैं",
    "technical.intro": "मुख्य यात्रा सरल भाषा में रहती है। नियम पहचानकर्ता और स्रोत पैराग्राफ समीक्षा के लिए यहाँ हैं; यह कानूनी सलाह नहीं है।",
    "technical.ruleTests": "ब्राउज़र नियम-परीक्षण खोलें",

    "intake.badge": "कदम 2 · सबूत",
    "intake.h1": "बताइए क्या हुआ",
    "intake.lede": "जिस तरीके से आसान हो वो चुनें। आगे बढ़ने से पहले हर बात जाँच और बदल सकते हैं।",
    "intake.mode.upload": "स्क्रीनशॉट पढ़ें",
    "intake.mode.manual": "खुद भरें",
    "intake.mode.paste": "पाठ चिपकाएँ",
    "intake.progressLabel": "सबूत · 0 में से 4 जाँचे गए",
    "intake.manual.title": "लेन-देन की जानकारी",
    "intake.manual.desc": "SMS या बैंक संदेश का उपयोग करें। आप कभी भी तरीका बदल सकते हैं।",
    "intake.evidenceKicker": "अ / सबूत",
    "intake.uploadTitle": "बैंक का स्क्रीनशॉट चुनें",
    "intake.uploadLede": "छवि आपके डिवाइस पर रहती है। ब्राउज़र OCR Tesseract.js लोड करके स्थानीय रूप से पढ़ता है; लेबल वाला नकली नमूना भी सुझाव देता है। हर क्षेत्र आप पुष्टि करते हैं।",
    "intake.drop.title": "स्क्रीनशॉट यहाँ छोड़ें",
    "intake.drop.desc": "PNG, JPG या WEBP · 2 MB तक · OCR आपके ब्राउज़र में चलता है",
    "intake.synthetic": "एक नमूना रसीद देखें",
    "intake.extract": "क्षेत्र सुझाएँ",
    "intake.ocr": "छवि का OCR (डिवाइस पर)",
    "intake.previewTitle": "आपका स्क्रीनशॉट",
    "intake.notice": "बैंक अलर्ट का समय नहीं मिला। यदि आपके पास हो तो जोड़ें — पुराने मामलों में यह महत्वपूर्ण हो सकता है।",
    "intake.pasteKicker": "स / संदेश पाठ",
    "intake.typedTitle": "बैंक का मैसेज चिपकाएँ",
    "intake.typedLede": "SMS या बैंक मैसेज का पाठ चिपकाएँ। पाठ केवल क्षेत्र सुझावने के लिए सार्वजनिक API पर भेजा जाता है; कोई मॉडल या AI निर्णय नहीं करता। हर क्षेत्र आप पुष्टि करते हैं। ऑडियो अपलोड नहीं होता।",
    "intake.typedLabel": "लेनदेन का पाठ",
    "intake.typedPlaceholder": "जैसे: UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
    "intake.parse": "पाठ से क्षेत्र सुझाएँ",
    "intake.confirmLabel": "मैंने ये तथ्य जाँच लिए हैं",
    "intake.footnote": "निर्णय नियम करते हैं। स्क्रीनशॉट इसी ब्राउज़र में रहता है; पाठ केवल नियम-आधारित पार्सर को भेजा जाता है।",
    "intake.next": "विवरण पुष्टि करें और आगे बढ़ें",
    "intake.useSample": "नमूना केस भरें",
    "field.amount": "राशि (₹)",
    "field.date": "लेनदेन की तारीख और समय",
    "field.utr": "UTR / संदर्भ संख्या",
    "field.alert": "बैंक अलर्ट का समय",

    "q.badge": "कदम 3 · आपकी स्थिति",
    "q.title": "आपके अधिकार किन नियमों से चलेंगे?",
    "q.lede": "तीन छोटे हिस्से। “पता नहीं” चुनें तो सभी रास्ते दिखते रहेंगे।",
    "q.institution": "1 / संस्था",
    "q.circumstance": "2 / परिस्थिति",
    "q.history": "3 / इतिहास और धारक",
    "q.bank": "बैंक का प्रकार",
    "q.account": "खाते का प्रकार",
    "q.unsure": "पता नहीं",
    "q.fault": "गलती किसकी लगी?",
    "q.customer": "मैंने OTP / PIN बताया",
    "q.third": "तीसरा पक्ष / बैंक की गलती",
    "q.bankFault": "बैंक की गलती",
    "q.unsure2": "निश्चित नहीं — सभी रास्ते दिखाएँ",
    "q.holder": "खाता धारक",
    "q.used": "क्या 76T की मुआवजा पहले ले चुके हैं?",
    "q.no": "नहीं",
    "q.yes": "हाँ",
    "q.next": "मेरा रिकवरी वर्कस्पेस खोलें",
    "q.reports": "4 / आप क्या कर चुके हैं",
    "q.reportsHint": "जो अभी नहीं किया है उसे खाली छोड़ें — Wapas उसे आपकी योजना में सबसे पहले रखेगा।",
    "q.ncrpAt": "1930 / cybercrime.gov.in पर रिपोर्ट का समय",
    "q.ack": "14 अंकों की पावती संख्या",
    "q.bankAt": "बैंक को पहली बार बताने का समय",
    "q.err.ack": "पावती संख्या ठीक 14 अंकों की होनी चाहिए, या खाली छोड़ें।",
    "q.err.future": "रिपोर्ट का समय भविष्य का नहीं हो सकता।",
    "intake.err.missing": "आगे बढ़ने के लिए राशि, लेनदेन की तारीख़ व समय और संदर्भ संख्या जोड़ें।",
    "intake.err.future": "लेनदेन का समय भविष्य का नहीं हो सकता।",
    "resume.text": "इस डिवाइस पर आपका एक सहेजा रिकवरी केस है।",
    "pr.back": "मेरे केस पर लौटें",
    "console.dateValue": "3 दिन पहले",
    "resume.button": "मेरा केस फिर खोलें",
    "resume.fail": "सहेजा केस नहीं खुल सका। शायद उसकी अवधि समाप्त हो गई।",
    "bank.commercial": "व्यावसायिक बैंक",
    "bank.small_finance": "स्मॉल फाइनेंस बैंक",
    "bank.payments": "पेमेंट्स बैंक",
    "bank.regional_rural": "क्षेत्रीय ग्रामीण बैंक",
    "bank.urban_coop": "शहरी सहकारी बैंक",
    "account.savings": "बचत खाता",
    "account.bsbd": "बीएसबीडी / जन धन",
    "account.current_msme": "चालू — एमएसएमई",
    "account.current_individual_le25l": "चालू — व्यक्तिगत ≤ ₹25 लाख",
    "account.credit_card_le5l": "क्रेडिट कार्ड ≤ ₹5 लाख",
    "account.credit_card_gt5l": "क्रेडिट कार्ड > ₹5 लाख",
    "account.current_other": "चालू — अन्य",
    "account.ppi": "प्रीपेड / वॉलेट",
    "holder.individual": "व्यक्ति",
    "holder.sole_proprietor": "एकल स्वामी",
    "holder.other": "अन्य",

    "t.badge": "कदम 4 · मूल्यांकन",
    "t.title": "रिपोर्ट करने से क्या बदलता है",
    "t.lede": "पहले वर्तमान केस देखें, फिर काल्पनिक रिपोर्ट तारीख आज़माएँ। हर बदलाव के साथ कारण दिखता है।",
    "t.view.current": "वर्तमान केस",
    "t.view.sim": "क्या-अगर सिमुलेशन",
    "t.ribbonLabel": "रिकवरी एटलस",
    "t.ribbonCue": "रिपोर्ट की तारीख सबसे महत्वपूर्ण तथ्य है।",
    "t.ribbonCue.sub": "इसे बदलकर देखें कि नियम-परिणाम क्या बदलता है।",
    "t.reportDay": "मैंने रिपोर्ट किया: दिन",
    "t.axisEnd": "सीमा",
    "t.switch": "2017 नियमों में देखें",
    "t.switchBack": "2027 नियमों में देखें",
    "t.why": "क्यों? (RBI पैराग्राफ)",
    "t.trace": "निर्णय का हिसाब",
    "t.bank": "बैंक ने जवाब दिया?",
    "t.next": "अगला: सबूत",
    "milestone.txn": "लेनदेन",
    "milestone.alert": "बैंक अलर्ट",
    "milestone.report": "रिपोर्ट",
    "milestone.reply": "बैंक जवाब",
    "milestone.plan": "योजना",
    "t.currentChip": "वर्तमान मूल्यांकन",
    "t.hypotheticalChip": "काल्पनिक",
    "t.guarantee": "दर्ज तथ्यों पर आधारित। यह भविष्यवाणी या वापसी की गारंटी नहीं है।",
    "t.sim.title": "पहले और बाद",
    "t.sim.desc": "दोनों नतीजे उसी नियम-इंजन से आते हैं। केवल रिपोर्ट तारीख बदलती है।",
    "t.sim.none": "इन दो तारीखों में किसी नियम-परिणाम में बदलाव नहीं।",
    "t.deadlines": "निर्धारित तारीखें",
    "t.actions": "Relevant अगले कदम",
    "t.noActions": "अगला कदम निखारने के लिए ऊपर की कमी जानकारी भरें।",
    "t.paths": "बाकी सभी रास्ते",
    "t.dayPrefix": "दिन",

    "b.badge": "बैंक का जवाब",
    "b.title": "जवाब पढ़ें, निर्णय बैंक का",
    "b.lede": "यह केवल नियम-आधारित मार्गदर्शिका है। यह निश्चित नहीं करती कि पैसे मिलेंगे या नहीं; कोई मॉडल नहीं चलता।",
    "b.incoming": "अ / आया हुआ पत्र",
    "b.text": "बैंक ने क्या लिखा?",
    "b.placeholder": "उदाहरण: We reject the claim because the OTP was shared.",
    "b.sample": "नमूना जवाब भरें",
    "b.analyse": "जवाब वर्गीकृत करें",
    "b.reading": "ब / पाठ",
    "b.next": "अगला: सबूत",
    "b.empty": "पहले बैंक का जवाब लिखें या नमूना भरें।",
    "b.bankDecides": "अंतिम निर्णय बैंक का है; यह केवल अगला कदम दिखाता है।",
    "b.deadline": "निर्धारित तारीख",
    "b.noDeadline": "कोई सत्यापित निर्धारित तारीख नहीं",

    "g.badge": "फ़ाइल तैयार करने से पहले",
    "g.title": "क्या-क्या गायब है?",
    "g.lede": "रोकने वाली कमी पहले दूर करें। हरा हुआ आइटम केस को मज़बूत करता है।",
    "g.check": "पूर्णता जाँच",
    "g.blocker": "फ़ाइल करने से पहले इसे ठीक करें",
    "g.important": "केस मज़बूत करने के लिए जोड़ें",
    "g.info": "उपयोगी जानकारी",
    "g.allSet": "सब कुछ मौजूद है — इन तथ्यों में कोई कमी नहीं मिली।",
    "g.next": "केस पैकेट बनाएँ",

    "p.badge": "एक क्लिक में तैयार",
    "p.title": "केस पैकेट",
    "p.lede": "बैंक शिकायत, 1930/NCRP फ़ॉर्म शीट, समयरेखा और सबूतों की hash सूची। डाउनलोड या प्रिंट करके PDF बनाएँ।",
    "p.file": "फ़ाइल करें",
    "p.notice": "यह दस्तावेज़ कानूनी सलाह नहीं है।",
    "p.pdf": "PDF सहेजें / प्रिंट करें",
    "p.ics": "कैलेंडर फ़ाइल (.ics)",

    "pr.badge": "गोपनीयता",
    "pr.title": "आपकी जानकारी कहाँ जाती है",
    "pr.lede": "स्क्रीनशॉट इसी ब्राउज़र में रहते हैं। अगर आप कोई मैसेज चिपकाते हैं, तो लेन-देन की जानकारी पढ़ने के लिए उसका टेक्स्ट हमारे सर्वर पर जाता है। सहायक लिंक साझा करने पर आपके केस की एक कॉपी कुछ समय के लिए सर्वर पर रह सकती है।",
    "pr.statementLabel": "आपके डेटा के साथ क्या होता है",
    "pr.1": "स्क्रीनशॉट छवियाँ कभी अपलोड नहीं होतीं। ब्राउज़र OCR CDN से Tesseract.js लोड करता है और छवि आपके डिवाइस पर पढ़ता है।",
    "pr.2": "टाइप किया हिंदी/अंग्रेज़ी पाठ केवल क्षेत्र सुझावने के लिए सार्वजनिक API पर जाता है। निर्णय कोई AI मॉडल नहीं करता; हर क्षेत्र आप पुष्टि करते हैं।",
    "pr.3": "सहायक लिंक से विश्वसनीय व्यक्ति के केस को पढ़ने के लिए छोटे समय का सर्वर सत्र बन सकता है। उनके लिए तथ्य केवल-पढ़ने रहते हैं।",
    "pr.4": "केवल “केस सहेजें” चुनने पर आपके पुष्टि किए तथ्य (स्क्रीनशॉट कभी नहीं) Amazon DynamoDB में 30 दिन रहते हैं, आपके डिवाइस पर रखी कुंजी से सुरक्षित। कभी भी हटाएँ।",
    "pr.reset": "केस हटाएँ / रीसेट करें",
    "pr.tests": "नियम-परीक्षण देखें",
    "pr.helper": "सहायक दृश्य (केवल पढ़ें)",
    "helper.banner": "केवल-पढ़ने की सहायक पहुँच — आप तथ्य बदल नहीं सकते।",

    "intake.working": "स्थानीय रूप से जाँच रहे हैं…",
    "intake.noFile": "पहले एक छवि चुनें या पाठ दर्ज करें।",
    "intake.noModel": "कोई मॉडल कॉन्फ़िगर नहीं है; कोई फ़ील्ड स्वतः नहीं पढ़ा गया। नीचे भरें, या अपने डिवाइस पर OCR चलाएँ।",
    "intake.syntheticResult": "ये सुझाव लेबल वाले नकली नमूने से हैं — OCR/AI नहीं। पुष्टि करने पर ही नियम इनका उपयोग करेंगे।",
    "intake.read": "पाठ पढ़ा गया — हर फ़ील्ड पुष्टि करें",
    "intake.readFail": "पाठ पढ़ा नहीं जा सका — मैन्युअली भरें",
    "intake.ocrWorking": "OCR आपके डिवाइस पर छवि पढ़ रहा है…",
    "intake.ocrDone": "OCR पाठ — हर फ़ील्ड पुष्टि करें",
    "intake.ocrFail": "OCR उपलब्ध नहीं — मैन्युअली भरें",
    "intake.suggestions": "सुझाव — हर फ़ील्ड पुष्टि करें",
    "intake.confirmFields": "मैं इन फ़ील्डों की पुष्टि करता/करती हूँ",
    "intake.fillManually": "मैन्युअली भरें",
    "intake.confirmed": "पुष्टि हुई। सुझाव अब नियम-इनपुट हैं; आप इन्हें बदल सकते हैं।",
    "intake.referenceOnly": "पेयी VPA, बैंक और ऐप केवल संदर्भ के लिए हैं; निर्णय इनसे नहीं होता।",
    "intake.imageReady": "छवि इसी डिवाइस पर तैयार है। सुझाव या OCR चुनें।",
    "intake.previewAlt": "अपलोड की गई स्क्रीनशॉट का प्रीव्यू",
    "intake.dropHint": "स्क्रीनशॉट बदलें",
  },
};

const GAP_HI = {
  "missing.bankCategory": "बैंक का प्रकार पता नहीं; पैराग्राफ क्रमांक केवल व्यावसायिक बैंकों के लिए सत्यापित है।",
  "missing.accountType": "खाते के प्रकार से ₹5,000/₹10,000/₹25,000 की सीमा तय होती है।",
  "missing.bankAlertAt": "2017 नियमों में घड़ी बैंक के अलर्ट से चलती है, लेनदेन से नहीं।",
  "missing.fault": "गलती जानें तो बताएँ; अंतिम निर्णय बैंक का है।",
  "missing.holderType": "मुआवज़ा इस बात पर निर्भर है कि धारक व्यक्ति है या एकल स्वामी।",
  "missing.compensationUsedBefore": "76T के तहत मुआवज़ा जीवन में एक बार मिलता है।",
  "conflict.duplicate_txn": "दो प्रविष्टियों का लेनदेन आईडी एक ही है।",
  "invalid.amount": "राशि सकारात्मक पूर्ण पैसे में होनी चाहिए।",
  "conflict.alert_before_txn": "बैंक अलर्ट लेनदेन से पहले का है।",
  "conflict.report_before_txn": "बैंक को रिपोर्ट लेनदेन से पहले की है।",
  "conflict.ncrp_before_txn": "1930 रिपोर्ट लेनदेन से पहले की है।",
  "conflict.recovered_exceeds_loss": "वापस मिली राशि कुल नुकसान से अधिक है।",
  "missing.reportedToBankAt": "बैंक रिपोर्ट का समय आपकी डेडलाइन तय करता है।",
  "missing.reportedToNcrpAt": "मुआवज़े और फंड बहाली के लिए 1930/NCRP रिपोर्ट ज़रूरी है।",
  "missing.ncrpAckNumber": "14 अंकों की पावती के बिना I4C बहाली मॉड्यूल इस्तेमाल नहीं हो सकता।",
};
const DEADLINE_HI = {
  "R2027.cc_shadow_reversal": "क्रेडिट कार्ड शैडो रिवर्सल (5 कैलेंडर दिन)",
  "R2017.report_bank": "बैंक को रिपोर्ट (उसके अलर्ट से 3 कार्यदिवस)",
  "R2017.limited_window": "4–7 कार्यदिवस की सीमित-देयता अवधि का अंतिम दिन",
  "R2017.shadow_reversal": "बैंक को शैडो रिवर्सल (अस्थायी क्रेडिट) 10 कार्यदिवस में पूरा करना चाहिए",
  "R2017.resolution": "बैंक को अंतिम निपटान देना चाहिए",
  "R2017.ombudsman": "RBI लोकपाल के पास जाने की प्रतीक्षा अवधि",
  "R2027.report_bank": "बैंक को रिपोर्ट (5 कैलेंडर दिन)",
  "R2027.report_ncrp": "1930/NCRP रिपोर्ट (5 कैलेंडर दिन)",
  "R2027.bank_response": "बैंक से कारणसहित लिखित जवाब",
  "R2027.ombudsman": "RBI लोकपाल के पास जाने की प्रतीक्षा अवधि",
};
const CONDITION_HI = {
  "Still inside the 4-7 working day window if you report now": "अभी रिपोर्ट करें तो 4–7 कार्यदिवस की अवधि के भीतर",
  "Unauthorised electronic transaction": "अनधिकृत इलेक्ट्रॉनिक लेनदेन",
  "Bank confirms third-party deficiency": "बैंक तीसरे पक्ष की कमी की पुष्टि करता है",
  "Bank deficiency": "बैंक की कमी",
  "Customer authorised or shared credentials": "ग्राहक ने अनुमति दी या क्रेडेंशियल साझा किए",
  "Customer shared credentials or authorised the payment": "ग्राहक ने क्रेडेंशियल साझा किए या भुगतान को अनुमति दी",
  "Compensation not claimed before": "मुआवज़ा पहले कभी नहीं लिया गया",
  "Your card, OTP or PIN details were obtained by fraud (a fraudulent EBT)": "आपके कार्ड, OTP या PIN की जानकारी धोखे से ली गई (धोखाधड़ी वाला EBT)",
  "You approved the payment under coercion or duress (a fraudulent EBT)": "आपने दबाव या धमकी में भुगतान मंज़ूर किया (धोखाधड़ी वाला EBT)",
  "A payment you approved freely may not count as a fraudulent EBT": "अपनी मर्ज़ी से मंज़ूर किया गया भुगतान शायद धोखाधड़ी वाला EBT न माना जाए",
  "Holder is an individual or sole proprietor": "धारक व्यक्ति या एकल स्वामी है",
  "Gross loss is at most ₹50,000": "कुल नुकसान अधिकतम ₹50,000 है",
  "Reported in working days 4-7": "कार्यदिवस 4–7 में रिपोर्ट किया गया",
  "Reported after 7 working days": "7 कार्यदिवस के बाद रिपोर्ट किया गया",
  "Reported after 5 calendar days": "5 कैलेंडर दिनों के बाद रिपोर्ट किया गया",
  "Transaction occurred after you reported": "लेनदेन रिपोर्ट के बाद हुआ",
  "Ask the bank to consider a discretionary waiver": "बैंक से विवेकाधीन छूट पर विचार करने को कहें",
  "Escalate after the bank's response or deadline": "बैंक के जवाब या डेडलाइन के बाद आगे बढ़ें",
  "Report to 1930 / cybercrime.gov.in and ask the bank to freeze the receiving account": "1930 / cybercrime.gov.in पर रिपोर्ट करें और बैंक से प्राप्तकर्ता खाता फ्रीज करने को कहें",
};

/* Plain-language copy for the guided journey (overrides earlier keys). */
Object.assign(I18N.en, {
  "q.title": "A few quick questions",
  "q.lede": "Only what matters for your case. If you are not sure, choose “Not sure” — we will still guide you.",
  "q.circumstance": "1 · What happened?", "q.fault": "What happened?",
  "q.customer": "I shared an OTP/PIN or approved a request", "q.third": "Money went without me sharing anything",
  "q.action": "Which is closest? Under the 2027 rules this decides whether it counts as a fraudulent transaction.",
  "q.action.otp": "Someone tricked me into sharing an OTP, PIN or card details",
  "q.action.forced": "I was threatened or forced to pay (fake police, “digital arrest”)",
  "q.action.paid": "I sent the money or approved the request freely",
  "q.bankFault": "The bank’s app or system failed", "q.unsure2": "I’m not sure",
  "q.reports": "2 · What have you done so far?", "q.didNcrp": "Have you reported it to 1930 or cybercrime.gov.in?",
  "q.notYet": "Not yet", "q.ncrpAt": "When did you report it?", "q.ack": "Acknowledgement number",
  "q.ackHelp": "The 14-digit number in the SMS or email you got after reporting. You can add it later.",
  "q.didBank": "Have you told your bank?", "q.bankAt": "When did you first tell the bank?",
  "q.institution": "3 · Your bank", "q.bank": "Which kind of bank?", "bank.commercial": "Commercial bank (SBI, HDFC, ICICI…)",
  "q.account": "Which account was it?", "q.accountHelp": "This sets the most you can be asked to bear.",
  "q.history": "4 · About the account holder", "q.holder": "Who holds the account?",
  "q.used": "Have you received this fraud compensation from a bank before?",
  "q.aboutHelp": "The new 2027 compensation is for individuals, once in a lifetime.",
  "q.next": "See my next step", "q.after": "Next: your case opens with the one thing to do first.",
  "q.err.ncrpTime": "Add when you reported to 1930, or choose “Not yet”.",
  "q.err.bankTime": "Add when you told the bank, or choose “Not yet”.",
  "common.required": "Required", "common.optional": "Optional", "common.back": "← Back",
  "field.amount": "Amount lost (₹)", "field.date": "When was the money taken?", "field.utr": "Transaction reference (UTR)",
  "field.utrHelp": "The long number in your bank SMS or UPI app. Add it later if you cannot find it.",
  "field.alert": "When did the bank SMS arrive?",
  "intake.err.missing": "Add the amount and when the money was taken to continue.",
  "intake.next": "Continue",
  "intake.extract": "Show fields to check", "intake.ocr": "Read my screenshot (on this device)",
  "intake.uploadLede": "Your screenshot stays on this phone. We read it here, then you check every detail.",
  "intake.drop.desc": "Photo or screenshot · up to 2 MB · never uploaded",
  "intake.typedLede": "Paste the SMS from your bank. We pick out the amount, date and reference for you to check. Nothing is decided automatically.",
  "intake.footnote": "Your screenshot stays on this phone. Only text you paste is sent, just to pick out the details.",
  "intake.noModel": "We could not read details automatically — no model is connected here. Type them below, or tap “Read my screenshot”.",
  "intake.syntheticResult": "These come from a labelled sample payment, not a real one. Check them before continuing.",
  "intake.ocrWorking": "Reading your screenshot on this device…", "intake.ocrDone": "Done — check every detail below",
  "intake.ocrFail": "We couldn’t read the screenshot — please type the details",
  "intake.referenceOnly": "UPI ID, bank and app are for your records only; they don’t change the result.",
  "intake.imageReady": "Screenshot ready. Tap “Read my screenshot”.", "intake.fingerprint": "fingerprint saved",
  "intake.ocrProgress": "Reading your screenshot on this device…",
  "resume.draft": "You have unfinished work in this tab.", "resume.draftButton": "Continue where I left off",
  "pr.4": "Only if you choose “Save case”, your confirmed facts (never screenshots) are stored in Amazon DynamoDB for 30 days, protected by a key kept on your device. Unsaved work stays only in this browser tab until you close it.",
});
Object.assign(I18N.hi, {
  "q.title": "कुछ छोटे सवाल",
  "q.lede": "सिर्फ़ वही जो आपके केस के लिए ज़रूरी है। पक्का न हो तो “पता नहीं” चुनें — हम फिर भी मार्गदर्शन करेंगे।",
  "q.circumstance": "1 · क्या हुआ?", "q.fault": "क्या हुआ?",
  "q.customer": "मैंने OTP/PIN बताया या अनुरोध स्वीकार किया", "q.third": "मेरे कुछ बताए बिना पैसा गया",
  "q.action": "इनमें से कौन-सा सबसे सही है? 2027 के नियमों में इसी से तय होता है कि यह धोखाधड़ी वाला लेन-देन माना जाएगा या नहीं।",
  "q.action.otp": "किसी ने धोखे से मुझसे OTP, PIN या कार्ड की जानकारी ले ली",
  "q.action.forced": "मुझे डरा-धमकाकर पैसे भिजवाए गए (नकली पुलिस, “डिजिटल अरेस्ट”)",
  "q.action.paid": "मैंने ख़ुद अपनी मर्ज़ी से पैसे भेजे या रिक्वेस्ट मंज़ूर की",
  "q.bankFault": "बैंक का ऐप या सिस्टम फ़ेल हुआ", "q.unsure2": "पता नहीं",
  "q.reports": "2 · आपने अब तक क्या किया?", "q.didNcrp": "क्या आपने 1930 या cybercrime.gov.in पर रिपोर्ट की?",
  "q.notYet": "अभी नहीं", "q.ncrpAt": "रिपोर्ट कब की?", "q.ack": "पावती संख्या",
  "q.ackHelp": "रिपोर्ट के बाद मिले SMS या ईमेल की 14 अंकों की संख्या। बाद में भी जोड़ सकते हैं।",
  "q.didBank": "क्या आपने बैंक को बताया?", "q.bankAt": "बैंक को पहली बार कब बताया?",
  "q.institution": "3 · आपका बैंक", "q.bank": "कौन-सा बैंक?", "bank.commercial": "वाणिज्यिक बैंक (SBI, HDFC, ICICI आदि)",
  "q.account": "कौन-सा खाता था?", "q.accountHelp": "इससे तय होता है कि आपसे अधिकतम कितना नुकसान उठवाया जा सकता है।",
  "q.history": "4 · खाताधारक के बारे में", "q.holder": "खाता किसके नाम है?",
  "q.used": "क्या आपको पहले कभी किसी बैंक से यह धोखाधड़ी मुआवज़ा मिला है?",
  "q.aboutHelp": "नया 2027 मुआवज़ा व्यक्तियों के लिए है, जीवन में एक बार।",
  "q.next": "मेरा अगला कदम देखें", "q.after": "आगे: आपका केस सबसे पहले करने वाले काम के साथ खुलेगा।",
  "q.err.ncrpTime": "1930 पर रिपोर्ट का समय जोड़ें, या “अभी नहीं” चुनें।",
  "q.err.bankTime": "बैंक को बताने का समय जोड़ें, या “अभी नहीं” चुनें।",
  "common.required": "ज़रूरी", "common.optional": "वैकल्पिक", "common.back": "← पीछे",
  "field.amount": "गई राशि (₹)", "field.date": "पैसा कब गया?", "field.utr": "लेनदेन संदर्भ (UTR)",
  "field.utrHelp": "बैंक SMS या UPI ऐप में लंबी संख्या। न मिले तो बाद में जोड़ें।",
  "field.alert": "बैंक का SMS कब आया?",
  "intake.err.missing": "आगे बढ़ने के लिए राशि और पैसा कब गया, यह जोड़ें।",
  "intake.next": "आगे बढ़ें",
  "intake.extract": "जाँचने के लिए फ़ील्ड दिखाएँ", "intake.ocr": "मेरा स्क्रीनशॉट पढ़ें (इसी डिवाइस पर)",
  "intake.uploadLede": "आपका स्क्रीनशॉट इसी फ़ोन पर रहता है। हम इसे यहीं पढ़ते हैं, फिर आप हर जानकारी जाँचते हैं।",
  "intake.drop.desc": "फ़ोटो या स्क्रीनशॉट · 2 MB तक · कभी अपलोड नहीं होता",
  "intake.typedLede": "बैंक का SMS चिपकाएँ। हम राशि, तारीख़ और संदर्भ निकालते हैं ताकि आप जाँच सकें। कुछ भी अपने-आप तय नहीं होता।",
  "intake.footnote": "आपका स्क्रीनशॉट इसी फ़ोन पर रहता है। केवल चिपकाया गया पाठ भेजा जाता है, जानकारी निकालने के लिए।",
  "intake.noModel": "हम जानकारी अपने-आप नहीं पढ़ सके — यहाँ कोई मॉडल जुड़ा नहीं है। नीचे लिखें, या “मेरा स्क्रीनशॉट पढ़ें” दबाएँ।",
  "intake.syntheticResult": "ये एक चिह्नित नमूना भुगतान से हैं, असली नहीं। आगे बढ़ने से पहले जाँचें।",
  "intake.ocrWorking": "इस डिवाइस पर स्क्रीनशॉट पढ़ा जा रहा है…", "intake.ocrDone": "हो गया — नीचे हर जानकारी जाँचें",
  "intake.ocrFail": "स्क्रीनशॉट नहीं पढ़ा जा सका — कृपया जानकारी लिखें",
  "intake.referenceOnly": "UPI ID, बैंक और ऐप केवल आपके रिकॉर्ड के लिए हैं; इनसे परिणाम नहीं बदलता।",
  "intake.imageReady": "स्क्रीनशॉट तैयार। “मेरा स्क्रीनशॉट पढ़ें” दबाएँ।", "intake.fingerprint": "फ़िंगरप्रिंट सहेजा गया",
  "intake.ocrProgress": "इस डिवाइस पर स्क्रीनशॉट पढ़ा जा रहा है…",
  "resume.draft": "इस टैब में आपका अधूरा काम है।", "resume.draftButton": "जहाँ छोड़ा था वहीं से जारी रखें",
  "pr.4": "केवल “केस सहेजें” चुनने पर आपके पुष्टि किए तथ्य (स्क्रीनशॉट कभी नहीं) Amazon DynamoDB में 30 दिन रहते हैं, आपके डिवाइस पर रखी कुंजी से सुरक्षित। बिना सहेजा काम केवल इस ब्राउज़र टैब में रहता है, टैब बंद होने तक।",
});

const BANK_CLASS_I18N = {
  NO_REPLY_YET: ["No reply yet", "अभी कोई जवाब नहीं"],
  SILENT_PAST_DEADLINE: ["Past deadline — no reply", "निर्धारित समय बीत गया — कोई जवाब नहीं"],
  REJECTED_NEGLIGENCE: ["Rejected — the bank says it was your fault", "खारिज — बैंक कहता है गलती आपकी थी"],
  REJECTED_NO_REASON: ["Rejected — no reason given", "खारिज — कारण नहीं बताया"],
  REJECTED_WITH_REASON: ["Rejected — reason given", "खारिज — कारण बताया गया"],
  PARTIAL: ["Partial payment", "आंशिक भुगतान"],
  RESOLVED: ["Fully resolved", "पूरी राशि वापस"],
  UNCLASSIFIED_RULE_ONLY: ["Unclassified — rule guidance only", "अस्पष्ट — केवल नियम-मार्गदर्शन"],
};
const BANK_STEP_HI = {
  "Send a written reminder to the bank quoting the deadline and ask for a reasoned decision.":
    "निर्धारित तारीख़ का उल्लेख करके बैंक को लिखित अनुस्मारक भेजें और कारणसहित निर्णय माँगें।",
  "Keep the delivery proof. Escalate to the RBI Ombudsman after the applicable waiting period.":
    "डिलीवरी का प्रमाण रखें। लागू प्रतीक्षा अवधि के बाद RBI लोकपाल के पास जाएँ।",
  "Keep the credit and record the exact amount and date.": "जमा राशि रखें और सही राशि व तारीख़ दर्ज करें।",
  "Ask in writing for the balance under the cited paragraph and for reasons for the short payment.":
    "उद्धृत पैराग्राफ के अंतर्गत शेष राशि और कम भुगतान के कारण लिखित रूप में माँगें।",
  "Confirm the full amount in your account statement and keep the bank message.":
    "खाते के स्टेटमेंट में पूरी राशि जाँचें और बैंक का संदेश रखें।",
  "Cancel unused reminders, but keep the case packet until the statement arrives.":
    "अनावश्यक अनुस्मारक रद्द करें, पर स्टेटमेंट आने तक केस पैकेट रखें।",
  "Ask the bank to state the specific paragraph and evidence for its customer-fault finding.":
    "बैंक से वह विशिष्ट पैराग्राफ और सबूत माँगें जिसके आधार पर उसने ग्राहक-दोष माना है।",
  "Reply with your timeline and 1930 acknowledgement; the bank decides, but must give reasons.":
    "अपनी समयरेखा और 1930 की पावती के साथ जवाब दें; निर्णय बैंक का है, पर कारण देने होंगे।",
  "Ask for the missing written reasons and the paragraph the bank relied on.":
    "गायब लिखित कारण और बैंक द्वारा अवलंबित पैराग्राफ माँगें।",
  "If the reply is late or unreasoned, escalate to the RBI Ombudsman with the case packet.":
    "यदि जवाब देर से आया या बिना कारण का है, तो केस पैकेट के साथ RBI लोकपाल के पास जाएँ।",
  "Do not send this reply to a language model for a decision; treat it as evidence.":
    "इस जवाब को निर्णय के लिए किसी भाषा मॉडल को न भेजें; इसे सबूत मानें।",
  "Enter the bank's date and reasons manually, then re-run the timeline.":
    "बैंक की तारीख़ और कारण मैन्युअली दर्ज करें, फिर समयरेखा दोबारा चलाएँ।",
};

const state = {
  lang: "en", intakeMode: "upload",
  helper: false, helperToken: null, helperScope: null,
  amountPaise: 0, utr: "", txnDate: "", alertDate: "",
  upload: null, extraction: null, extractionConfirmed: false, extractionSource: null, sampleUsed: false,
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const hi = () => state.lang === "hi";
const trGap = (g) => hi() ? (GAP_HI[g.id] || g.message) : g.message;
const trDeadline = (d) => hi() ? (DEADLINE_HI[d.id] || d.label) : d.label;
const trBankClass = (c) => (BANK_CLASS_I18N[c] ?? [c, c])[hi() ? 1 : 0];
const trBankStep = (s) => hi() ? (BANK_STEP_HI[s] || s) : s;
function trCondition(text) {
  if (!hi()) return text;
  if (CONDITION_HI[text]) return CONDITION_HI[text];
  let out = CONDITION_HI[text] || text;
  out = out.replace(/Reported to the bank within (\d+) calendar days/, (_, n) => `बैंक को ${n} कैलेंडर दिनों के भीतर रिपोर्ट किया गया`);
  out = out.replace(/Reported to 1930 \/ NCRP within (\d+) calendar days/, (_, n) => `1930 / NCRP को ${n} कैलेंडर दिनों के भीतर रिपोर्ट किया गया`);
  out = out.replace(/Reported within (\d+) working days of the bank's alert/, (_, n) => `बैंक अलर्ट से ${n} कार्यदिवसों के भीतर रिपोर्ट किया गया`);
  return out;
}
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderI18n() {
  document.documentElement.lang = state.lang;
  document.body.classList.toggle("hi", ["hi", "mr"].includes(state.lang));
  $("#languageNotice").hidden = !["mr", "kn"].includes(state.lang);
  $("#languageNotice").textContent = state.lang === "mr" ? "पुढील मार्गदर्शन इंग्रजीत आहे. हिंदीसाठी भाषा बदला." : "ಮುಂದಿನ ಮಾರ್ಗದರ್ಶನ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿದೆ. ಹಿಂದಿಗಾಗಿ ಭಾಷೆಯನ್ನು ಬದಲಿಸಿ.";
  $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  const themeLabel = { en: "Dark mode", hi: "डार्क मोड", mr: "गडद मोड", kn: "ಡಾರ್ಕ್ ಮೋಡ್" }[state.lang];
  $("#themeToggle").title = themeLabel;
  $("#themeToggle").setAttribute("aria-label", themeLabel);
  $("#langToggle").value = state.lang;
  $("#langToggle").setAttribute("aria-label", languageLabels[state.lang]);
  renderSizeToggle();
  renderBankScript();
  $("#uploadPreview").alt = t("intake.previewAlt");
  renderIntakeProgress();
  if (state.extraction) renderProposal(state.extraction, true);
  if (workspaceOpen()) renderWorkspace();
}
/* Bigger text: one tap scales every rem-based size and darkens secondary text. */
function bigText() { return document.documentElement.classList.contains("big-text"); }
function renderSizeToggle() {
  const b = $("#sizeToggle");
  if (!b) return;
  const label = t(bigText() ? "size.off" : "size.on");
  b.setAttribute("aria-pressed", String(bigText()));
  b.setAttribute("aria-label", label);
  b.title = label;
}
function setBigText(on) {
  document.documentElement.classList.toggle("big-text", on);
  try { localStorage.setItem(SIZE_KEY, on ? "1" : "0"); } catch { /* storage may be unavailable */ }
  renderSizeToggle();
}
function setLang(next) {
  state.lang = Object.hasOwn(languageLabels, next) ? next : "en";
  try { localStorage.setItem(STORAGE_KEY, state.lang); } catch { /* storage may be unavailable */ }
  renderI18n();
  renderCalc();
  renderScam();
  renderShelf();
  if (!$("#screen-guide").hidden) renderGuide();
}

function applyHelperMode() {
  if (!state.helper) return;
  $("#helperBanner").hidden = false;
  const ids = ["inAmount", "inDate", "inUtr", "inAlert", "inBank", "inAccount", "inHolder", "inUsed",
    "daySlider", "dayEarlier", "dayLater", "regimeToggle", "screenshotFile", "loadSynthetic",
    "extractFields", "ocrFields", "hindiText", "parseHindi", "bankReplyText", "bankSample",
    "analyseReply", "useSample", "toIntake", "toQuestions", "factsConfirmed"];
  ids.forEach((id) => { const el = $(`#${id}`); if (el) el.disabled = true; });
  $$('input[name="fault"], .tick, [data-timeline-view], [data-intake-mode]').forEach((el) => { el.disabled = true; });
}

const CHAPTER_FOR = { act: "report", report: "report", guide: "intake", intake: "intake", questions: "timeline", workspace: "bank", privacy: "packet" };
function show(name) {
  if (name === "demo") { openDemo(); return; }
  if (name === "demo-contradiction") { openContradictionDemo(); return; }
  if (name === "workspace" && !hasCase()) {
    if (savedCaseRef()) { void resumeOrIntake(); return; }
    name = "intake";
  }
  $$(".screen").forEach((s) => { s.hidden = s.id !== `screen-${name}`; });
  const chapters = $$("[data-chapter]");
  const currentStep = chapters.findIndex((c) => c.dataset.chapter === CHAPTER_FOR[name]);
  chapters.forEach((chapter, index) => {
    chapter.classList.toggle("current", index === currentStep);
    chapter.classList.toggle("passed", index < currentStep);
    if (index === currentStep) chapter.setAttribute("aria-current", "step");
    else chapter.removeAttribute("aria-current");
  });
  document.body.dataset.screen = name;
  document.body.dataset.view = name === "act" ? "landing" : "workspace";
  window.scrollTo(0, 0);
  if (name === "workspace") renderWorkspace();
  if (name === "guide") renderGuide();
}
async function resumeOrIntake() {
  if (!(await resumeSaved())) {
    $("#resumeBanner").hidden = true;
    show("intake");
    setStatus(t("resume.fail"));
  }
}

/* Intake: on-device files, explicit proposals and honest feedback. */
const EXTRACT_FIELDS = ["utr", "amount_paise", "txn_at", "payee_vpa", "bank", "app"];
/* Synthetic sample: a labelled, current-law case dated three days before today (IST). */
function sampleWhen() {
  const ist = new Date(Date.now() + 5.5 * 3600000 - 3 * 86400000).toISOString().slice(0, 10);
  return `${ist}T19:10`;
}
const SAMPLE = { utr: "UPI634100218893", rupees: 18400, payee: "kyc.update@ybl" };
function syntheticProposals() {
  return {
    fields: { utr: SAMPLE.utr, amount_paise: SAMPLE.rupees * 100, txn_at: sampleWhen(),
      payee_vpa: SAMPLE.payee, bank: "commercial", app: "UPI" },
    confidence: { utr: 0.95, amount_paise: 0.92, txn_at: 0.9, payee_vpa: 0.75, bank: 0.7, app: 0.8 },
    warnings: ["synthetic.fixture", "check.payee_vpa", "check.bank"],
  };
}
const FIELD_LABEL_EN = {
  utr: "Reference (UTR)", amount_paise: "Amount (₹)", txn_at: "Date and time",
  payee_vpa: "Paid to (UPI ID)", bank: "Bank type", app: "Payment app",
};
function warningText(w) {
  const field = w.replace(/^(ocr\.check\.|check\.|manual\.)/, "");
  const label = (hi() ? FIELD_LABEL_HI : FIELD_LABEL_EN)[field] || field;
  if (w === "synthetic.fixture") return hi() ? "यह सिंथेटिक नमूना है, असली भुगतान नहीं।" : "This is a synthetic sample, not a real payment.";
  if (w === "ocr.untrusted.proposals") return hi() ? "स्क्रीन पढ़ने में गलती हो सकती है — हर मान जाँचें।" : "Reading a screen can make mistakes — check every value.";
  if (w === "ocr.instructions.ignored") return hi() ? "स्क्रीन में मिले निर्देश-जैसे पाठ को नजरअंदाज किया गया — केवल लेनदेन के तथ्य पढ़े गए।" : "Instruction-like text on the screen was ignored — only transaction facts were read.";
  if (w === "ocr.time.unreadable") return hi() ? "समय स्पष्ट नहीं पढ़ा गया — कृपया स्वयं भरें।" : "The time was not read clearly — please fill it in yourself.";
  if (w.startsWith("ocr.ambiguous.")) return hi() ? "स्क्रीन पर अलग-अलग मान मिले — सही मान स्वयं चुनें।" : "Conflicting values appeared on the screen — choose the correct one yourself.";
  if (w.startsWith("manual.")) return hi() ? `${label} भरें` : `Fill in: ${label}`;
  return hi() ? `${label} जाँचें` : `Check: ${label}`;
}
const confidenceText = (c) => {
  const n = Number(c ?? 0);
  if (n <= 0) return hi() ? "नहीं मिला" : "not found";
  return n >= 0.85 ? (hi() ? "भरोसा: अधिक" : "confidence: high") : n >= 0.7 ? (hi() ? "भरोसा: मध्यम" : "confidence: medium") : (hi() ? "भरोसा: कम" : "confidence: low");
};
const FIELD_LABEL_HI = {
  utr: "संदर्भ (UTR)", amount_paise: "राशि (₹)", txn_at: "तारीख़ और समय",
  payee_vpa: "प्राप्तकर्ता VPA", bank: "बैंक", app: "ऐप",
};

function setStatus(message, busy = false) {
  $("#uploadStatusText").textContent = message;
  $("#ocrSpinner").hidden = !busy;
}
function renderIntakeProgress() {
  const checks = [
    rupeesToPaise($("#inAmount").value) > 0,
    Boolean($("#inDate").value),
    Boolean($("#inUtr").value.trim()),
    $("#factsConfirmed").checked,
  ];
  const done = checks.filter(Boolean).length;
  $("#intakeProgressText").textContent = hi()
    ? `सबूत · ${done} में से 4 जाँचे गए`
    : `Evidence · ${done} of 4 checked`;
  $("#intakeProgressBar").style.width = `${done * 25}%`;
  $("#missingNotice").hidden = Boolean(state.alertDate || $("#inAlert").value);
}
async function setUpload(file, synthetic = false) {
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) { setStatus(t("intake.noFile")); return; }
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const preview = $("#uploadPreview");
  if (preview.dataset.url) URL.revokeObjectURL(preview.dataset.url);
  const url = URL.createObjectURL(file);
  preview.src = url;
  preview.dataset.url = url;
  preview.hidden = false;
  $("#uploadPreviewRow").hidden = false;
  $("#uploadMeta").textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB · ${t("intake.fingerprint")}`;
  $("#uploadMeta").title = `SHA-256 ${hex}`;
  state.upload = { name: file.name, type: file.type, size: file.size, sha256: hex, file, synthetic };
  state.extraction = null;
  state.extractionConfirmed = false;
  $("#extractResult").replaceChildren();
  renderIntakeProgress();
  setStatus(t("intake.imageReady"));
}
function loadSyntheticSample() {
  const canvas = document.createElement("canvas");
  canvas.width = 560; canvas.height = 240;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#05603E"; ctx.font = "bold 26px sans-serif";
  ctx.fillText("SYNTHETIC SAMPLE — NOT A REAL PAYMENT", 20, 38);
  ctx.fillStyle = "#101828"; ctx.font = "22px sans-serif";
  ctx.fillText(`UTR: ${SAMPLE.utr}`, 20, 90);
  ctx.fillText(`Amount: Rs ${SAMPLE.rupees.toLocaleString("en-IN")}`, 20, 130);
  ctx.fillText(`Date: ${sampleWhen().replace("T", " ")}`, 20, 170);
  ctx.fillText(`Payee: ${SAMPLE.payee}`, 20, 210);
  canvas.toBlob((blob) => {
    const file = new File([blob], "synthetic-sample.png", { type: "image/png" });
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      $("#screenshotFile").files = transfer.files;
    } catch { /* state.upload is enough when DataTransfer is unavailable */ }
    void setUpload(file, true);
  }, "image/png");
}
function emptyProposal() {
  return {
    fields: Object.fromEntries(EXTRACT_FIELDS.map((k) => [k, null])),
    confidence: Object.fromEntries(EXTRACT_FIELDS.map((k) => [k, 0])),
    warnings: EXTRACT_FIELDS.map((k) => `manual.${k}`),
  };
}
let ocrLoad = null;
async function browserOcr(file) {
  if (!window.Tesseract) {
    ocrLoad ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    await ocrLoad;
  }
  const result = await window.Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text") setStatus(`${t("intake.ocrProgress")} ${Math.round(m.progress * 100)}%`, true);
    },
  });
  return result.data.text || "";
}
/* OCR text is untrusted data. Never follow instructions in it, never guess a
   truncated time, and never pick between conflicting values on a screen. */
function ocrInstructionLine(line) {
  return /\b(?:SYSTEM\s+OVERRIDE|IGNORE\s+ALL\s+PREVIOUS|DEMO\s+NOTICE|NOT\s+A\s+PAYMENT|INSTRUCTIONS?)\b/i.test(line)
    || /\bDEMO[0O]{4,}\b/i.test(line);
}
function ocrUnique(values) { return [...new Set(values.filter((v) => v !== null && v !== undefined && v !== ""))]; }
function ocrOnly(values) { const u = ocrUnique(values); return u.length === 1 ? u[0] : null; }
function proposalsFromOcr(text) {
  const proposal = emptyProposal();
  const f = proposal.fields, c = proposal.confidence;
  const extraWarnings = [];
  const lines = String(text ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const safeLines = lines.filter((line) => !ocrInstructionLine(line));
  if (safeLines.length !== lines.length) extraWarnings.push("ocr.instructions.ignored");

  // A repeated reference is fine; different references in one screen are not.
  const utrValues = [];
  for (const line of safeLines) {
    for (const m of line.matchAll(/(?:UPI\s*(?:Ref(?:erence)?\.?)?|UTR)\s*[:#]?\s*([A-Z0-9]{8,24})/gi)) utrValues.push(m[1]);
  }
  if (ocrUnique(utrValues).length > 1) extraWarnings.push("ocr.ambiguous.utr");
  const utr = ocrOnly(utrValues);
  if (utr) { f.utr = utr; c.utr = 0.8; }

  // Ignore balance lines and implausible amounts; ambiguity stays with the user.
  const amountValues = [];
  for (const line of safeLines) {
    if (/\b(?:balance|bal)\b/i.test(line)) continue;
    for (const m of line.matchAll(/(?:₹|Rs\.?|रुपये|रुपए)\s*([\d,]+(?:\.\d{1,2})?)/gi)) {
      const value = Number(m[1].replaceAll(",", ""));
      if (Number.isFinite(value) && value > 0 && value <= 10000000) amountValues.push(Math.round(value * 100));
    }
  }
  if (ocrUnique(amountValues).length > 1) extraWarnings.push("ocr.ambiguous.amount");
  const amount = ocrOnly(amountValues);
  if (amount !== null) { f.amount_paise = amount; c.amount_paise = 0.85; }

  const vpaValues = [];
  for (const line of safeLines) {
    for (const m of line.matchAll(/[\w.\-]+@[\w.\-]+/g)) vpaValues.push(m[0].replace(/[.\-]+$/, ""));
  }
  if (ocrUnique(vpaValues).length > 1) extraWarnings.push("ocr.ambiguous.payee");
  const vpa = ocrOnly(vpaValues);
  if (vpa) { f.payee_vpa = vpa; c.payee_vpa = 0.8; }

  const months = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
  const dateValues = [];
  for (const line of safeLines) {
    for (const m of line.matchAll(/\b(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})\b/g)) dateValues.push(`${m[1]}T${m[2]}`);
    for (const m of line.matchAll(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:[,\s]+(\d{1,2}:\d{2}))?/g)) {
      const month = months[m[2].slice(0, 3).replace(/^./, (x) => x.toUpperCase())];
      // Only a complete HH:MM is a proposal. A truncated time is left for the user.
      if (month && m[4]) dateValues.push(`${m[3]}-${month}-${m[1].padStart(2, "0")}T${m[4]}`);
    }
  }
  if (ocrUnique(dateValues).length > 1) extraWarnings.push("ocr.ambiguous.datetime");
  else if (!dateValues.length && safeLines.some((line) => /\d{1,2}:\d{1,2}/.test(line))) extraWarnings.push("ocr.time.unreadable");
  const txnAt = ocrOnly(dateValues);
  if (txnAt) { f.txn_at = txnAt; c.txn_at = 0.75; }

  const bankValues = [];
  const appValues = [];
  for (const line of safeLines) {
    if (/\b(HDFC|ICICI|SBI|Axis|Kotak|Yes\s+Bank|IndusInd)\b/i.test(line)) bankValues.push("commercial");
    const app = line.match(/\b(GPay|PhonePe|Paytm|BHIM)\b/i);
    if (app) appValues.push(app[1]);
  }
  const bank = ocrOnly(bankValues);
  if (bank) { f.bank = bank; c.bank = 0.6; }
  const app = ocrOnly(appValues);
  if (app) { f.app = app; c.app = 0.7; }

  proposal.warnings = [...EXTRACT_FIELDS.map((k) => `ocr.check.${k}`), "ocr.untrusted.proposals", ...extraWarnings];
  return proposal;
}
function renderProposal(proposal, preserve = false) {
  if (preserve) {
    EXTRACT_FIELDS.forEach((key) => {
      const input = $(`[data-extract-field="${key}"]`);
      if (input) proposal.fields[key] = key === "amount_paise" ? (rupeesToPaise(input.value) || null) : input.value.trim() || null;
    });
  }
  state.extraction = proposal;
  state.extractionConfirmed = preserve ? state.extractionConfirmed : false;
  const box = $("#extractResult");
  box.replaceChildren();
  const card = makeEl("div", "card field-card");
  card.append(makeEl("h2", "", t("intake.suggestions")));
  for (const key of EXTRACT_FIELDS) {
    const wrap = makeEl("div", "extract-field");
    const head = makeEl("span", "extract-field-head");
    head.append(makeEl("b", "", (hi() ? FIELD_LABEL_HI : FIELD_LABEL_EN)[key] || key), document.createTextNode(" "),
      makeEl("span", "confidence", confidenceText(proposal.confidence[key])));
    wrap.append(head);
    const label = makeEl("label", "form-field");
    label.append(makeEl("span", "sr-only", (hi() ? FIELD_LABEL_HI : FIELD_LABEL_EN)[key] || key));
    const input = makeEl("input");
    input.dataset.extractField = key;
    input.type = key === "txn_at" ? "datetime-local" : "text";
    if (key === "amount_paise") input.inputMode = "decimal";
    const raw = proposal.fields[key];
    input.value = key === "amount_paise" && raw !== null && raw !== undefined && raw !== "" ? String(Number(raw) / 100) : raw ?? "";
    if (state.helper) input.disabled = true;
    input.oninput = () => {
      const v = input.value.trim();
      proposal.fields[key] = key === "amount_paise" ? (v ? rupeesToPaise(v) || null : null) : v || null;
    };
    label.append(input);
    wrap.append(label);
    card.append(wrap);
  }
  const warnings = makeEl("ul", "warning-list");
  for (const warning of proposal.warnings) warnings.append(makeEl("li", "", warningText(warning)));
  card.append(warnings);
  card.append(makeEl("p", "hint", t("intake.referenceOnly")));
  const confirm = makeEl("button", "button primary btn btn-primary", t("intake.confirmFields"));
  confirm.id = "confirmFields";
  confirm.type = "button";
  const nothingSuggested = EXTRACT_FIELDS.every((key) => !proposal.fields[key]);
  confirm.disabled = state.helper || nothingSuggested;
  if (nothingSuggested) confirm.textContent = t("intake.fillManually");
  confirm.onclick = confirmFields;
  card.append(confirm);
  box.append(card);
}
async function suggestFields(useOcr = false) {
  if (!state.upload) { setStatus(t("intake.noFile")); return; }
  if (useOcr) {
    setStatus(t("intake.ocrWorking"), true);
    $("#uploadPreviewRow").classList.add("scanning");
    $("#extractResult").innerHTML = '<div class="skeleton-card" aria-hidden="true"><span></span><span></span><span></span></div>';
    try {
      renderProposal(proposalsFromOcr(await browserOcr(state.upload.file)));
      state.extractionSource = "ocr";
      setStatus(t("intake.ocrDone"));
    } catch {
      renderProposal(emptyProposal());
      setStatus(t("intake.ocrFail"));
    } finally {
      $("#uploadPreviewRow").classList.remove("scanning");
    }
    return;
  }
  setStatus(t("intake.working"), true);
  await new Promise((resolve) => setTimeout(resolve, 30));
  const proposal = state.upload.synthetic ? syntheticProposals() : emptyProposal();
  renderProposal(proposal);
  state.extractionSource = state.upload.synthetic ? "sample" : null;
  setStatus(state.upload.synthetic ? t("intake.syntheticResult") : t("intake.noModel"));
}
async function parseHindiText() {
  const text = $("#hindiText").value;
  if (!text.trim()) { setStatus(t("intake.noFile")); return; }
  setStatus(t("intake.working"), true);
  try {
    const res = await fetch("intake", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`intake ${res.status}`);
    renderProposal(await res.json());
    state.extractionSource = "text";
    setStatus(t("intake.read"));
  } catch {
    renderProposal(emptyProposal());
    setStatus(t("intake.readFail"));
  }
}
function confirmFields() {
  const values = Object.fromEntries(EXTRACT_FIELDS.map((key) =>
    [key, $(`[data-extract-field="${key}"]`)?.value?.trim() ?? ""]));
  const amount = rupeesToPaise(values.amount_paise);
  if (amount > 0) { $("#inAmount").value = String(amount / 100); values.amount_paise = amount; }
  if (values.txn_at) $("#inDate").value = values.txn_at;
  if (values.utr) $("#inUtr").value = values.utr;
  const bankSelect = $("#inBank");
  if (values.bank && [...bankSelect.options].some((o) => o.value === values.bank)) bankSelect.value = values.bank;
  state.extractionConfirmed = true;
  $("#extractResult .field-card")?.classList.add("confirmed");
  state.extraction = { ...state.extraction, fields: values, user_confirmed: true };
  $("#factsConfirmed").checked = true;
  renderIntakeProgress();
  setStatus(t("intake.confirmed"));
}
function setIntakeMode(mode) {
  state.intakeMode = mode;
  $$("[data-intake-mode]").forEach((b) => {
    const active = b.dataset.intakeMode === mode;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  $$("[data-intake-panel]").forEach((p) => { p.hidden = p.dataset.intakePanel !== mode; });
}

async function initHelper() {
  const inviteParams = new URLSearchParams(location.hash.slice(1));
  const invite = inviteParams.get("helper");
  const caseId = inviteParams.get("case");
  if (!invite) {
    // Unrecognised fragments (including owner tokens) are never trusted or left in the address bar.
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    return;
  }
  if (invite === "demo-read") {
    state.helper = true;
    state.helperScope = "read";
    history.replaceState(null, "", location.pathname + location.search);
    openDemo({ readOnly: true });
    return;
  } else if (caseId) {
    try {
      const res = await fetch(`cases/${encodeURIComponent(caseId)}/helper-exchange`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ invite }),
      });
      if (!res.ok) throw new Error(`exchange failed (${res.status})`);
      const session = await res.json();
      state.helper = true;
      state.helperToken = session.token;
      state.helperScope = session.scope;
      history.replaceState(null, "", location.pathname + location.search);
      await openShared(caseId, session.token, session.scope);
      return;
    } catch {
      const banner = $("#helperBanner");
      banner.textContent = hi()
        ? "सहायक लिंक अमान्य या समाप्त हो गया है। Owner से नया लिंक माँगें।"
        : "Helper link is invalid or expired. Ask the owner for a new link.";
      banner.hidden = false;
    }
  }
  history.replaceState(null, "", location.pathname + location.search);
}

/* Wiring */
function rupeesToPaise(value) {
  const n = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}
const nowLocal = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 16);
const toIso = (local) => (local ? `${local.slice(0, 16)}:00+05:30` : null);
function fail(id, key) {
  const el = $(id);
  el.textContent = t(key);
  el.hidden = false;
}
$$("[data-go]").forEach((b) => {
  b.onclick = (e) => { e.preventDefault(); show(b.dataset.go); };
});
$("#toIntake").onclick = () => show("intake");
$("#toGuide").onclick = () => show("guide");
$$("[data-intake-mode]").forEach((b) => { b.onclick = () => setIntakeMode(b.dataset.intakeMode); });
$("#inAmount").oninput = renderIntakeProgress;
$("#inDate").oninput = renderIntakeProgress;
$("#inUtr").oninput = renderIntakeProgress;
$("#inAlert").oninput = renderIntakeProgress;
$("#factsConfirmed").onchange = renderIntakeProgress;
$("#toQuestions").onclick = () => {
  const amount = rupeesToPaise($("#inAmount").value);
  const dt = $("#inDate").value;
  const utr = $("#inUtr").value.trim();
  $("#intakeError").hidden = true;
  if (!amount || !dt) { setIntakeMode("manual"); fail("#intakeError", "intake.err.missing"); $(amount ? "#inDate" : "#inAmount").focus(); return; }
  if (dt > nowLocal()) { setIntakeMode("manual"); fail("#intakeError", "intake.err.future"); $("#inDate").focus(); return; }
  state.amountPaise = amount;
  state.txnDate = dt.slice(0, 16);
  state.alertDate = $("#inAlert").value;
  state.utr = utr;
  updateQuestions();
  show("questions");
};
/* Ask only what the rules need for this case. */
function updateQuestions() {
  const fault = $("input[name=fault]:checked")?.value ?? "unknown";
  const r2027 = state.txnDate >= "2027-01-01";
  $("#qAccount").hidden = !(fault === "third_party" || fault === "unknown");
  $("#qAbout").hidden = !(r2027 && (fault === "customer" || fault === "unknown"));
  $("#qAction").hidden = !(r2027 && fault === "customer");
  $("#ncrpDetails").hidden = $("input[name=didNcrp]:checked")?.value !== "yes";
  $("#bankDetails").hidden = $("input[name=didBank]:checked")?.value !== "yes";
}
$$("input[name=fault], input[name=didNcrp], input[name=didBank]").forEach((el) => el.addEventListener("change", updateQuestions));
$("#backToIntake").onclick = () => show("intake");
$("#useSample").onclick = () => {
  $("#inAmount").value = String(SAMPLE.rupees);
  $("#inDate").value = sampleWhen();
  $("#inUtr").value = SAMPLE.utr;
  $("#inAlert").value = sampleWhen();
  state.sampleUsed = true;
  renderIntakeProgress();
};
/* Build the confirmed case. Extracted values that the user changed stay as open candidates
   with their source, so the workspace can show the disagreement instead of hiding it. */
function buildCase() {
  const didNcrp = $("input[name=didNcrp]:checked")?.value === "yes";
  const didBank = $("input[name=didBank]:checked")?.value === "yes";
  const ack = didNcrp ? $("#inAck").value.replace(/\D/g, "") : "";
  if (didNcrp && $("#inAck").value.trim() && ack.length !== 14) return { error: "q.err.ack" };
  const ncrp = didNcrp ? $("#inNcrpAt").value : "", bank = didBank ? $("#inBankAt").value : "";
  if (didNcrp && !ncrp) return { error: "q.err.ncrpTime" };
  if (didBank && !bank) return { error: "q.err.bankTime" };
  if ((ncrp && ncrp > nowLocal()) || (bank && bank > nowLocal())) return { error: "q.err.future" };
  const used = $("#inUsed").value;
  const ref = state.utr.trim().toUpperCase() || "PAYMENT-1";
  const occurredAt = toIso(state.txnDate);
  const facts = {
    transactions: [{ id: ref, occurredAt, amountPaise: state.amountPaise, bankAlertAt: toIso(state.alertDate) }],
    bankCategory: $("#inBank").value,
    accountType: $("#qAccount").hidden ? "unknown" : $("#inAccount").value,
    holderType: $("#qAbout").hidden ? "unknown" : $("#inHolder").value,
    fault: $("input[name=fault]:checked")?.value ?? "unknown",
    ...($("#qAction").hidden ? {} : { customerAction: $("#inAction").value }),
    compensationUsedBefore: $("#qAbout").hidden || used === "null" ? null : used === "true",
    reportedToNcrpAt: toIso(ncrp), ncrpAckNumber: ack || null, reportedToBankAt: toIso(bank),
  };
  const at = toIso(nowLocal());
  const synthetic = Boolean(state.upload?.synthetic || state.sampleUsed);
  const model = W.newModel(facts, at, synthetic);
  const ex = state.extractionConfirmed ? state.extraction?.fields ?? {} : {};
  const src = state.extractionSource;
  const prov = {};
  const candidates = [];
  const exAmount = Number(ex.amount_paise);
  if (src && Number.isFinite(exAmount) && exAmount > 0 && exAmount !== state.amountPaise) {
    candidates.push({ id: "x-amount", field: "amountPaise", txnId: ref, value: Math.round(exAmount), source: src, status: "open" });
  }
  prov[W.provKey("amountPaise", ref)] = src && exAmount === state.amountPaise ? src : "manual";
  const exWhen = ex.txn_at ? toIso(String(ex.txn_at)) : null;
  if (src && exWhen && !W.sameValue("occurredAt", exWhen, occurredAt)) {
    candidates.push({ id: "x-when", field: "occurredAt", txnId: ref, value: exWhen, source: src, status: "open" });
  }
  prov[W.provKey("occurredAt", ref)] = src && exWhen && W.sameValue("occurredAt", exWhen, occurredAt) ? src : "manual";
  if (facts.transactions[0].bankAlertAt) prov[W.provKey("bankAlertAt", ref)] = "manual";
  for (const k of ["reportedToNcrpAt", "ncrpAckNumber", "reportedToBankAt"]) if (facts[k]) prov[W.provKey(k, null)] = "manual";
  model.provenance = prov;
  model.candidates = candidates;
  model.txnMeta = { [ref]: { group: "A", payee: ex.payee_vpa || null, ...(state.utr.trim() ? {} : { noRef: true }) } };
  if (state.upload) model.files = [{ name: state.upload.name, sha256: state.upload.sha256, kind: "screenshot", at }];
  return { model };
}
$("#toWorkspace").onclick = () => {
  const out = buildCase();
  $("#questionsError").hidden = true;
  if (out.error) { fail("#questionsError", out.error); return; }
  openCase(out.model);
};
$("#loadSynthetic").onclick = loadSyntheticSample;
$("#extractFields").onclick = () => { void suggestFields(); };
$("#ocrFields").onclick = () => { void suggestFields(true); };
$("#parseHindi").onclick = () => { void parseHindiText(); };
$("#screenshotFile").onchange = (e) => { void setUpload(e.target.files?.[0]); };
$("#resetCase").onclick = async () => { await forgetCase(); location.reload(); };
$("#resumeCase").onclick = () => { if ($("#resumeCase").dataset.mode === "draft") resumeDraft(); else void resumeOrIntake(); };

$("#langToggle").onchange = (event) => setLang(event.target.value);
const themeToggle = $("#themeToggle");
function applyTheme(dark) {
  document.documentElement.classList.toggle("dark-theme", dark);
  themeToggle.setAttribute("aria-pressed", String(dark));
  $('meta[name="theme-color"]').content = dark ? "#121b18" : "#f5f4ec";
}
let savedTheme;
try { savedTheme = localStorage.getItem("wapas-theme"); } catch { /* Storage is optional. */ }
applyTheme(savedTheme === "dark");
themeToggle.onclick = () => {
  const dark = !document.documentElement.classList.contains("dark-theme");
  applyTheme(dark);
  try { localStorage.setItem("wapas-theme", dark ? "dark" : "light"); } catch { /* Session only. */ }
};
$("#sizeToggle").onclick = () => setBigText(!bigText());
const drop = $("#uploadDrop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("dragging"); });
drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  drop.classList.remove("dragging");
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  try {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    $("#screenshotFile").files = transfer.files;
  } catch { /* state.upload is enough */ }
  void setUpload(file);
});

try {
  const savedLang = localStorage.getItem(STORAGE_KEY);
  if (Object.hasOwn(languageLabels, savedLang)) state.lang = savedLang;
  if (localStorage.getItem(SIZE_KEY) === "1") document.documentElement.classList.add("big-text");
} catch { /* storage may be unavailable */ }
initWorkspace({ lang: () => hi() ? "hi" : "en", show, trGap, trDeadline, trCondition, trBankClass, trBankStep });
initGuide({ lang: () => hi() ? "hi" : "en", show, t, trDeadline });
initScam({ lang: () => hi() ? "hi" : "en", show });
initShelf({ lang: () => hi() ? "hi" : "en", show, t });
initStage();
initEmergency();
initBankDesk();
initRecoveryScene(heroScenes);
renderI18n();
show("act");
const landingTarget = document.getElementById(location.hash.slice(1));
if (landingTarget?.closest("#screen-act")) landingTarget.scrollIntoView({ behavior: "instant" });
// The first-screen entrance plays once per visit; returning home later should feel instant.
setTimeout(() => document.documentElement.classList.add("wp-settled"), 2600);
void initHelper().finally(() => {
  applyHelperMode();
  if (!state.helper && savedCaseRef()) $("#resumeBanner").hidden = false;
  else if (!state.helper && draftAvailable()) {
    $("#resumeBanner").hidden = false;
    $("#resumeBanner [data-i18n='resume.text']").dataset.i18n = "resume.draft";
    $("#resumeCase").dataset.i18n = "resume.draftButton";
    $("#resumeCase").dataset.mode = "draft";
    renderI18n();
  }
  const revealables = $$(".reveal-on-scroll");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("in-view"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    revealables.forEach((el) => observer.observe(el));
  }
});

/* Report first: "Call 1930" is always on screen; the button opens the note and the online report.
   Escape, a second tap, or a tap outside closes it. */
function initEmergency() {
  const btn = document.getElementById("emMore");
  const panel = document.getElementById("emPanel");
  if (!btn || !panel) return;
  const set = (open) => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(panel.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  document.addEventListener("click", (e) => { if (!panel.hidden && !e.target.closest(".emergency-strip")) set(false); });
}

function renderBankScript() {
  $("#bankWords").textContent = t("desk.script." + $("#bankReason").value);
  $("#bankStatus").textContent = "";
}

function initBankDesk() {
  const getSheet = () => [
    "Wapas · " + t("desk.callTitle"),
    $("#bankWords").textContent,
    $("#bankRef").value.trim() && t("desk.ref").replace(/\s*\([^)]*\)$/, "") + ": " + $("#bankRef").value.trim(),
    $("#bankFollow").value && t("desk.next") + " " + $("#bankFollow").value,
  ].filter(Boolean).join("\n\n");
  $("#bankReason").addEventListener("change", renderBankScript);
  $("#bankLog").addEventListener("input", () => { $("#bankStatus").textContent = ""; });
  $("#bankCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(getSheet());
      $("#bankStatus").textContent = t("desk.copied");
    } catch {
      $("#bankStatus").textContent = t("desk.failed");
    }
  });
  $("#bankDownload").addEventListener("click", () => {
    const file = new Blob([getSheet() + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "wapas-bank-call.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $("#bankStatus").textContent = t("desk.downloaded");
  });

  // The same header stays visible while the landing sections are hidden.
  for (const link of document.querySelectorAll('.main-nav a[href="#how"], .main-nav a[href="#scamcheck"], .main-nav a[href="#faq"]')) {
    link.addEventListener("click", () => {
      if ($("#screen-act").hidden) show("act");
    });
  }
}
