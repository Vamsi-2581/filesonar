# The README demo

`demo.gif` shows OpenClaw on WhatsApp using filesonar. The conversation is real: OpenClaw
(qwen3.6:27b through Ollama) with filesonar's MCP server and skill, on its WhatsApp
channel, answering on the [benchmark](../benchmark)'s mock files, a made-up family called
the Riveras. Requests, replies and the filesonar tools each turn called are in
[`chat/script.js`](chat/script.js), copied from those runs. The phone and the diagram are
drawn by [`chat/index.html`](chat/index.html).

## Making it again

1. Build the mock files with `python benchmark/make_corpus.py DIR` and arrange them as a
   home folder: `Documents`, `Pictures`, `Videos`, `Recordings`, `Downloads`. The
   large-file scene uses an 80 MB `Videos/Wedding/ceremony-full.mp4`.
2. Upload the tax forms, the trips and the budget (as a Google Sheet) to a
   "Rivera Family" folder in a Google Drive, and sign in with `filesonar drive login`.
   The config: those folders as `roots`, `[index] max_file_size_mb = 500`, and under
   `[drive]` `enabled = true`, `folders = ["Rivera Family"]`,
   `share_folder = "Sent from my laptop"`.
3. Index it as the user `sam`, so paths read `/home/sam/...`:
   `docker build -f demo/Dockerfile -t filesonar-demo .` and
   `docker run --rm --network host -v HOME_DIR:/home/sam filesonar-demo index`.
4. Make a separate OpenClaw profile (`openclaw --profile filesonar-demo`) whose only MCP
   server is `docker run --rm -i ... filesonar-demo serve`, with filesonar's skill in its
   workspace, and send each request with
   `openclaw --profile filesonar-demo agent --local --channel whatsapp --session-id ID -m "..." --json`.
   Check every reply against the files before using it.
5. Render: `cd demo/chat && npm install && node render.mjs` writes `chat/demo.mp4`
   (1920x1200) and `demo.gif`. It needs Chrome and ffmpeg.

The photos and sounds in the mock files are CC0 or public domain (see
`benchmark/media.json`). The WhatsApp and Google Drive marks come from
[Simple Icons](https://simpleicons.org) (CC0) and belong to their owners. The font is
Inter, under the SIL Open Font License (`chat/assets/Inter-LICENSE.txt`).
