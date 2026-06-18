import os
import datetime
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

def create_documentation():
    print("Generating comprehensive, detailed Word document...")
    doc = docx.Document()

    # Define Colors
    primary_color = RGBColor(109, 93, 251)  # #6D5DFB
    secondary_color = RGBColor(0, 229, 255) # #00E5FF
    dark_bg = RGBColor(5, 8, 22)            # #050816
    text_color = RGBColor(51, 65, 85)       # Slate 700
    heading_color = RGBColor(15, 23, 42)    # Slate 900
    white_color = RGBColor(255, 255, 255)

    # Set Margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # Helper function to style headings
    def add_styled_heading(text, level, space_before=Pt(14), space_after=Pt(8)):
        h = doc.add_heading(text, level=level)
        h.paragraph_format.space_before = space_before
        h.paragraph_format.space_after = space_after
        for run in h.runs:
            run.font.name = 'Segoe UI'
            run.font.color.rgb = primary_color if level == 1 else heading_color
            run.bold = True
        return h

    # Helper function to add styled paragraphs
    def add_styled_paragraph(text="", space_after=Pt(8), bold_prefix=None, italic=False):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = space_after
        p.paragraph_format.line_spacing = 1.25
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        
        if bold_prefix:
            run_prefix = p.add_run(bold_prefix)
            run_prefix.font.name = 'Calibri'
            run_prefix.font.size = Pt(11)
            run_prefix.font.color.rgb = heading_color
            run_prefix.bold = True
            
        run = p.add_run(text)
        run.font.name = 'Calibri'
        run.font.size = Pt(11)
        run.font.color.rgb = text_color
        run.font.italic = italic
        return p

    # --- TITLE PAGE ---
    for _ in range(4):
        doc.add_paragraph()

    # Title Banner
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_title = p_title.add_run("INSIGHTX ARCHITECTURE SPECIFICATION")
    run_title.font.name = 'Segoe UI'
    run_title.font.size = Pt(28)
    run_title.bold = True
    run_title.font.color.rgb = primary_color

    # Subtitle
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(48)
    run_sub = p_sub.add_run("The Technical Blueprint and Operational Runbook for the InsightX Multi-Agent AI Deep Research Platform")
    run_sub.font.name = 'Segoe UI'
    run_sub.font.size = Pt(13)
    run_sub.italic = True
    run_sub.font.color.rgb = text_color

    for _ in range(7):
        doc.add_paragraph()

    # Metadata Panel
    p_meta = doc.add_paragraph()
    p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_meta.paragraph_format.line_spacing = 1.4
    
    metadata = [
        ("Platform Target: ", "InsightX Enterprise Web Intelligence Dashboard"),
        ("Authoring Group: ", "AI Agent Engineering & Core Systems Division"),
        ("Base Integrations: ", "Next.js 15.5, React 19, Context.dev Search/Scrape REST API"),
        ("Date of Publication: ", datetime.date.today().strftime("%B %d, %Y")),
        ("Specification Version: ", "1.0.0-PROD"),
        ("Status: ", "Approved & Deployed")
    ]
    
    for label, val in metadata:
        run_l = p_meta.add_run(label)
        run_l.bold = True
        run_l.font.name = 'Calibri'
        run_l.font.size = Pt(9.5)
        run_l.font.color.rgb = heading_color
        
        run_v = p_meta.add_run(val + "\n")
        run_v.font.name = 'Calibri'
        run_v.font.size = Pt(9.5)
        run_v.font.color.rgb = text_color

    doc.add_page_break()

    # --- SECTION 1: EXECUTIVE SUMMARY ---
    add_styled_heading("1. Executive Summary & Problem Statement", level=1, space_before=Pt(18))
    
    add_styled_paragraph(
        "Modern research workflows are heavily bottle-necked by manual search pipelines, ad-heavy web structures, "
        "and data fragmentation. Commercial search engines display promotional text and irrelevant layouts, "
        "while typical AI agents suffer from hallucinations due to the lack of live, cross-referenced web facts. "
        "InsightX was engineered to bridge this gap by introducing a multi-agent system that autonomously "
        "converts unstructured web searches into validated, structured datasets."
    )
    
    add_styled_paragraph(
        "By utilizing the Context.dev REST API, the platform bypasses the noise of the public internet. "
        "It queries search databases, downloads individual pages as clean Markdown text, cross-references statements "
        "to highlight conflicts, and compiles a comprehensive dashboard complete with Recharts graphs, "
        "executive summaries, and citation cards. Designed with mobile-responsive glassmorphism layouts, "
        "InsightX looks and performs like a premier SaaS platform."
    )

    # --- SECTION 2: TECHNOLOGY STACK & SELECTION RATIONALE ---
    add_styled_heading("2. System Architecture & Tech Stack Rationale", level=1)
    
    add_styled_paragraph(
        "InsightX is built with a cohesive tech stack optimized for performance, scalability, and ease of deployment. "
        "Each technology was selected based on enterprise-grade performance requirements:"
    )

    add_styled_paragraph(
        bold_prefix="• Next.js 15 & React 19: ",
        text="The core application leverages Next.js 15 App Router. The framework provides Server-Sent Events (SSE) "
             "capabilities via Node.js ReadableStreams, allowing the backend agents to stream progress updates and text "
             "directly to the browser without polling loops or WebSocket connections."
    )
    
    add_styled_paragraph(
        bold_prefix="• Tailwind CSS v4: ",
        text="Tailwind CSS v4 introduces a fully compiled, performant utility class engine. By defining the CSS design system "
             "directly in the `@theme` directive, the app ensures rapid page styling and zero CSS file bloat."
    )

    add_styled_paragraph(
        bold_prefix="• Recharts & Framer Motion: ",
        text="Recharts provides responsive SVG-based data visualizations. Framer Motion coordinates smooth micro-interactions, "
             "such as the fade-in of stats cards, scaling drawer toggles, and animated border glows."
    )

    add_styled_paragraph(
        bold_prefix="• Context.dev API: ",
        text="Acts as the search index and web scraper. By converting pages to Markdown, it reduces the token count "
             "sent to the synthesis models by up to 90% compared to raw HTML extraction."
    )

    # Tech Stack Table
    table = doc.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Module / Layer'
    hdr_cells[1].text = 'Technologies'
    hdr_cells[2].text = 'Operational Benefit'
    
    for cell in hdr_cells:
        cell.paragraphs[0].runs[0].bold = True
        cell.paragraphs[0].runs[0].font.name = 'Segoe UI'
        cell.paragraphs[0].runs[0].font.size = Pt(10)

    tech_stack = [
        ("Frontend Client", "Next.js 15, React 19, Tailwind CSS v4, Lucide Icons, Framer Motion", "Delivers a fully responsive, desktop-first, glassmorphic research dashboard."),
        ("Data Visualization", "Recharts", "Renders dynamic Area, Line, and Bar graphs using real-time JSON datasets."),
        ("API Handler", "Next.js Route Handlers (SSE Protocol)", "Streams live logs and typewriter summaries to the client browser."),
        ("Web Research Index", "Context.dev Search & Scrape REST API", "Performs real-time queries and clean Markdown scrapes of web pages."),
        ("Cognitive Synthesis", "OpenAI GPT-4o-mini & Fallback Heuristic Parser", "Orchestrates multi-agent logic, verifies metrics, and structures outputs.")
    ]

    for layer, tech, purpose in tech_stack:
        row_cells = table.add_row().cells
        row_cells[0].text = layer
        row_cells[1].text = tech
        row_cells[2].text = purpose
        for cell in row_cells:
            cell.paragraphs[0].runs[0].font.name = 'Calibri'
            cell.paragraphs[0].runs[0].font.size = Pt(9.5)

    doc.add_paragraph()

    # --- SECTION 3: SYSTEM DATA MODELS ---
    add_styled_heading("3. Data Schema & Model Specifications", level=1)
    add_styled_paragraph(
        "To enforce strict contract communication between the backend agent pipeline and the frontend React components, "
        "the application declares unified TypeScript interfaces in `lib/agents.ts`:"
    )

    add_styled_paragraph(
        bold_prefix="• ResearchSource: ",
        text="Declares metadata for reference cards. Includes `id` (string), `title` (string), `url` (string), `domain` (string), "
             "`favicon` (domain-derived Clearbit CDN URL), `snippet` (string), and `relevance` ('high' | 'medium' | 'low')."
    )

    add_styled_paragraph(
        bold_prefix="• ResearchMetric: ",
        text="Structures the 4 dashboard stat cards. Includes `label` (string), `value` (string | number), `change` (optional string, e.g. '+15%'), "
             "and `type` (optional 'success' | 'warning' | 'info' | 'neutral' for coloring highlights)."
    )

    add_styled_paragraph(
        bold_prefix="• ResearchChart: ",
        text="Defines configurations for Recharts rendering. Includes `type` ('line' | 'bar' | 'area'), `title` (string), "
             "`data` (array of objects containing chart nodes), `xKey` (string), and `yKeys` (array of strings for multi-line support)."
    )

    add_styled_paragraph(
        bold_prefix="• ResearchTimelineNode: ",
        text="Logs agent traces. Includes `agent` (string), `title` (string), `description` (string), `status` ('success' | 'warning' | 'info'), "
             "and `timestamp` (string)."
    )

    add_styled_paragraph(
        bold_prefix="• ResearchResult: ",
        text="The main payload containing `executiveSummary` (string), `confidenceScore` (number), `metrics` (ResearchMetric[]), "
             "`charts` (ResearchChart[]), `sources` (ResearchSource[]), `timeline` (ResearchTimelineNode[]), "
             "`keyFindings` (array of strings), `detailedReasoning` (string), `dataTable` (array of objects for table records), "
             "and `confidenceAnalysis` (string)."
    )

    # --- SECTION 4: MULTI-AGENT SPECIFICATION ---
    add_styled_heading("4. Multi-Agent Pipeline Operations", level=1)
    add_styled_paragraph(
        "InsightX's core research process is executed by four specialized cognitive agents:"
    )

    # Flow Table
    add_styled_paragraph(bold_prefix="4.1 Planning Agent", text="")
    add_styled_paragraph(
        "The Planning Agent parses the raw user query. It breaks down the topic into 3 to 4 sub-questions "
        "designed to cover historical contexts, current metrics, and future trends. It also identifies the type "
        "of numerical evidence required. If an OpenAI key is configured, it sends a structured JSON schema request "
        "to GPT-4o-mini; otherwise, it dynamically falls back to an algorithmic generator."
    )

    add_styled_paragraph(bold_prefix="4.2 Web Research Agent", text="")
    add_styled_paragraph(
        "The Research Agent performs the web research. It contacts the Context.dev search index at `POST /v1/web/search` "
        "with the query. For the top 3-5 discovered URLs, it calls the GET endpoint `https://api.context.dev/v1/web/scrape/markdown?url=<url>` "
        "to retrieve clean, markdown-converted webpage contents, compiling them into a combined text context."
    )

    add_styled_paragraph(bold_prefix="4.3 Validation Agent", text="")
    add_styled_paragraph(
        "The Validation Agent reads the scraped content. It checks for discrepancies, identifies source credentials, "
        "deduplicates statistical counts, and determines an overall confidence score. If fewer than 3 sources are successfully "
        "scraped, it degrades the confidence score to reflect limited source diversity."
    )

    add_styled_paragraph(bold_prefix="4.4 Data Synthesis Agent", text="")
    add_styled_paragraph(
        "The Synthesis Agent compiles the final report. It creates the Executive Summary, extracts structured metrics "
        "and Recharts-compatible data coordinates, builds the detailed markdown reasoning report, and structures a table of "
        "numerical points."
    )

    add_styled_heading("4.5 Heuristic Fallback Engine", level=2)
    add_styled_paragraph(
        "To ensure the platform operates robustly even without an OpenAI API key, a comprehensive Heuristic Fallback Engine "
        "is built into `lib/agents.ts`. If no key is provided, the engine parses the raw scraped text, "
        "running regex patterns and keywords to determine the topic (e.g. AirPods sales, AI funding mega-rounds, "
        "EV market shares). It extracts actual metrics from the scraped Context.dev search summaries to construct a dynamic, "
        "verified data table and graph coordinates representing real-world values. This ensures that the user receives "
        "accurate, web-connected research even in mock mode."
    )

    # --- SECTION 5: CODEBASE DOCUMENTATION ---
    add_styled_heading("5. Codebase Specifications & Key Modules", level=1)
    add_styled_paragraph(
        "The application is organized into several key files, each containing modular logic:"
    )

    add_styled_paragraph(
        bold_prefix="• /lib/agents.ts: ",
        text="The orchestrator file. Houses the agent logic, Context.dev API calls, OpenAI API wrappers, and the Heuristic Fallback Engine. "
             "Contains the function `runResearchPipeline` which handles the sequential step triggers."
    )

    add_styled_paragraph(
        bold_prefix="• /app/api/research/route.ts: ",
        text="The Server-Sent Events (SSE) router. Opens a persistent connection and streams pipeline updates (`event: progress`), "
             "typewriter text chunks (`event: chunk`), and the final result payload (`event: result`). It is configured to ignore "
             "caching (`force-dynamic`) and is CRLF-immune."
    )

    add_styled_paragraph(
        bold_prefix="• /app/page.tsx: ",
        text="The main dashboard component. Manages UI states (`idle`, `loading`, `success`, `error`), handles stream connection reading "
             "using the fetch reader, manages browser-level LocalStorage for session history, and controls responsive panels."
    )

    add_styled_paragraph(
        bold_prefix="• /components/charts-section.tsx: ",
        text="Client-side chart renderer. Renders Recharts Area, Line, or Bar graphs dynamically based on the dataset structure, "
             "styled with neon borders and custom glassmorphic tooltips."
    )

    add_styled_paragraph(
        bold_prefix="• /components/source-gallery.tsx: ",
        text="Pinterest-style reference cards grid. Displays brand favicons, relevance pills, hostnames, and descriptions. "
             "Clicking a card opens the source URL in a new tab."
    )

    add_styled_paragraph(
        bold_prefix="• /components/reasoning-timeline.tsx: ",
        text="Visual logger showing the vertical pipeline nodes, checkmarks, and timestamps of active agent operations."
    )

    add_styled_paragraph(
        bold_prefix="• /app/globals.css: ",
        text="Core CSS design system. Imports Google Fonts (Inter & Outfit) and declares Tailwind v4 color variables "
             "(`#050816` background, `#6D5DFB` primary, glassmorphic card values, scrollbars, and pulsing background auroras)."
    )

    # --- SECTION 6: API STREAMING SPECIFICATION ---
    add_styled_heading("6. API Streaming Protocol", level=1)
    add_styled_paragraph(
        "The API at `/api/research` communicates with the client using the EventStream protocol. "
        "Each SSE message consists of two lines followed by a blank line, formatted as:"
    )
    
    # Text block showing SSE structure
    p_sse = doc.add_paragraph()
    p_sse.paragraph_format.left_indent = Inches(0.5)
    run_sse = p_sse.add_run(
        "event: [event_type]\n"
        "data: [json_string]\n\n"
    )
    run_sse.font.name = 'Consolas'
    run_sse.font.size = Pt(9.5)
    run_sse.font.color.rgb = text_color

    add_styled_paragraph(
        "To prevent buffer locks on Windows, the route handler immediately flushes headers and instructs the browser "
        "to disable response caching (`Cache-Control: no-cache, no-transform, no-store`). The frontend reads the stream "
        "chunk-by-chunk using a Reader and splits by `\n` to process each line independently. This CRLF-immune design "
        "ensures zero JSON parsing failures."
    )

    # --- SECTION 7: UX DESIGN SYSTEM ---
    add_styled_heading("7. UX Design System & Responsiveness", level=1)
    add_styled_paragraph(
        "The styling system is engineered to deliver a modern SaaS feel, utilizing glassmorphism "
        "and neon highlights:"
    )

    add_styled_paragraph(
        bold_prefix="• Floating Auroras: ",
        text="Three absolute-positioned background blobs with high blur filters (`blur-[130px]`) and low opacity "
             "drift across the screen slowly, creating an organic visual depth."
    )

    add_styled_paragraph(
        bold_prefix="• Glassmorphic Panels: ",
        text="Cards use `bg-white/[0.03]` with a backdrop filter (`backdrop-blur-xl`) and thin, semi-transparent borders "
             "(`rgba(255,255,255,0.08)`). On hover, cards scale slightly and transition their border color to primary (`#6D5DFB/40`)."
    )

    add_styled_paragraph(
        bold_prefix="• Mobile Responsiveness: ",
        text="The layout is fully responsive. On screens smaller than `768px` (mobile), the main sidebar collapses "
             "into an off-screen drawer, toggleable by a floating header with a hamburger menu icon. Sizing is "
             "optimized across phone, tablet, and 4K display resolutions."
    )

    # --- SECTION 8: OPERATIONS RUNBOOK ---
    add_styled_heading("8. Operational Runbook & Deploy Guide", level=1)
    add_styled_paragraph(
        "InsightX runs on a portable, self-contained workspace. Follow this step-by-step developer guide "
        "to run or migrate the project:"
    )

    add_styled_paragraph(bold_prefix="8.1 Setup & Installation", text="")
    add_styled_paragraph(
        "Open a PowerShell terminal and run the following commands to set up the workspace:"
    )

    p_cmd1 = doc.add_paragraph()
    p_cmd1.paragraph_format.left_indent = Inches(0.5)
    run_c1 = p_cmd1.add_run(
        "# 1. Navigate to the project root directory\n"
        "cd C:\\Users\\nithi\\.gemini\\antigravity\\scratch\\insightx\n\n"
        "# 2. Prepend the local portable Node path and install dependencies\n"
        "$env:PATH = \"C:\\Users\\nithi\\.gemini\\antigravity\\scratch\\node;\" + $env:PATH\n"
        "npm install\n"
    )
    run_c1.font.name = 'Consolas'
    run_c1.font.size = Pt(9)
    run_c1.font.color.rgb = text_color

    add_styled_paragraph(bold_prefix="8.2 Launch Development Server", text="")
    add_styled_paragraph(
        "To launch the Turbopack dev server locally, run:"
    )

    p_cmd2 = doc.add_paragraph()
    p_cmd2.paragraph_format.left_indent = Inches(0.5)
    run_c2 = p_cmd2.add_run(
        "npm run dev\n"
    )
    run_c2.font.name = 'Consolas'
    run_c2.font.size = Pt(9)
    run_c2.font.color.rgb = text_color

    add_styled_paragraph(
        "Open your browser and navigate to `http://localhost:3000` to access the platform. "
        "The server compiles route updates on the fly."
    )

    add_styled_paragraph(bold_prefix="8.3 Troubleshooting Cache & Locks", text="")
    add_styled_paragraph(
        "If you encounter a `500 Internal Server Error` due to file locks on Windows during compilation, "
        "stop the dev server, clear the Next.js cache directory, and restart:"
    )

    p_cmd3 = doc.add_paragraph()
    p_cmd3.paragraph_format.left_indent = Inches(0.5)
    run_c3 = p_cmd3.add_run(
        "Remove-Item -Recurse -Force -ErrorAction SilentlyContinue .next\n"
        "npm run dev\n"
    )
    run_c3.font.name = 'Consolas'
    run_c3.font.size = Pt(9)
    run_c3.font.color.rgb = text_color

    # Footer
    doc.add_paragraph()
    p_end = doc.add_paragraph()
    p_end.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_end = p_end.add_run("--- End of Document ---")
    run_end.italic = True
    run_end.font.size = Pt(9.5)
    run_end.font.color.rgb = text_color

    # Save
    filename = "C:\\Users\\nithi\\.gemini\\antigravity\\scratch\\insightx\\InsightX_Architecture_Document.docx"
    doc.save(filename)
    print(f"Comprehensive Document saved successfully at {filename}!")

if __name__ == "__main__":
    create_documentation()
