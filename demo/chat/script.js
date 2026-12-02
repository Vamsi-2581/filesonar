// The conversation in the demo. Each request and reply is what OpenClaw answered on its
// WhatsApp channel, with filesonar's MCP server and skill, on the mock files
// (qwen3.6:27b through Ollama). `tools` lists the filesonar tools it called.
// `path` is the route the request takes in the diagram.
const TURNS = [
  {
    user: "Send me the receipt from the hardware store",
    path: ["wa", "oc", "fs", "laptop"],
    caption: "filesonar finds the receipt by the text in the photo.",
    tools: "search_files → prepare_file",
    reply: {
      text: "Here's the receipt from Hartley Hardware (dated May 22, 2024):\n\n- Cordless drill (18V)\n- Wood screws (pack of 100)\n- Wall anchors\n- Subtotal: $60.47 + tax",
      media: { type: "photo", src: "assets/receipt.jpg" },
    },
  },
  {
    user: "Send me the sunset photos from the beach",
    path: ["wa", "oc", "fs", "laptop"],
    caption: "Photos are found by what they show, described by a vision model on your laptop.",
    tools: "search_files → prepare_file ×7",
    reply: {
      text: "Here are the 7 beach sunset photos I found:",
      media: { type: "album", srcs: ["assets/sunset-5064.jpg", "assets/sunset-5061.jpg", "assets/sunset-5059.jpg", "assets/sunset-5063.jpg"], more: "+3" },
    },
  },
  {
    user: "Send me the voice memo where I talked about the dentist",
    path: ["wa", "oc", "fs", "laptop"],
    caption: "Voice memos are found by what was said in them.",
    tools: "search_files → prepare_file",
    reply: { text: "", media: { type: "voice", dur: "0:07" } },
  },
  {"user": "Send me the full video of our wedding ceremony", "path": ["wa", "oc", "fs", "laptop"], "caption": "80 MB is too big for WhatsApp, so OpenClaw asks before uploading it.", "tools": "search_files → prepare_file: too large for chat", "reply": {"text": "Found it — `ceremony-full.mp4`, about 80 MB, 5 minutes long, recorded at 1920×1308.\n\nIt's too large to send directly through chat, and it's not in your Google Drive yet. Want me to upload it to your Drive and send you a link?"}},
  {"user": "Yes please", "path": ["wa", "oc", "fs", "laptop", "drive"], "caption": "filesonar uploads a copy to your Google Drive and returns a private link.", "tools": "share_file", "reply": {"text": "Here's the full wedding ceremony video, uploaded to your Google Drive:\n\nhttps://drive.google.com/file/d/1LmdPW6GYLmQPwzYtYNK6p0XuuOxJPXsP/view?usp=drivesdk\n\nIt's in the \"Sent from my laptop\" folder in your Drive. Only you can open that link. 🎉", "link": {"title": "ceremony-full.mp4 - Google Drive"}}},
  {"user": "Can you find my 2022 W-2?", "path": ["wa", "oc", "fs", "drive"], "caption": "Google Drive is searched too, including the text in scanned PDFs.", "tools": "search_files", "reply": {"text": "Found it! Your 2022 W-2 is in Google Drive. Here are the details:\n\n**File:** `w2-2022-scan.pdf`\n**Location:** My Drive / Rivera Family / Taxes\n**Employer:** Brightline Logistics Inc.\n**Wages:** $74,900.00\n**Last modified:** February 18, 2023\n\nHere's the link to open it in Google Drive: https://drive.google.com/file/d/1aYRIPIGkmTkPXen245qrMcAmg7pY_Oxa/view?usp=drivesdk\n\nWould you like me to download it to your computer, or would you prefer to open it directly in Drive?", "link": {"title": "w2-2022-scan.pdf - Google Drive"}}},
  {"user": "Save it to my laptop", "path": ["wa", "oc", "fs", "drive", "laptop"], "caption": "filesonar downloads the file from Drive into Downloads on your laptop.", "tools": "save_to_computer", "reply": {"text": "Done! Your 2022 W-2 has been saved to your laptop at:\n\n**/home/sam/Downloads/w2-2022-scan.pdf**\n\nIt's about 630 KB. You should be able to find it in your Downloads folder."}},
];

const WAVE = [0.0, 0.96, 0.9, 0.63, 0.93, 0.86, 0.57, 0.01, 0.74, 0.81, 0.78, 0.65, 0.58, 0.77, 0.73, 0.87, 0.69, 0.88, 0.75, 0.81, 0.79, 0.83, 0.78, 0.9, 0.94, 0.61, 0.74, 0.62, 0.8, 0.88, 1.0, 0.76, 0.78, 0.76, 0.84, 0.84, 0.86, 0.84, 0.73, 0.77, 0.79, 0.84, 0.92, 0.76, 0.36, 0.0];
