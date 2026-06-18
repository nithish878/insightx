import os
import datetime
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

def create_documentation():
    print("Generating professional Word document...")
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
    def add_styled_heading(text, level, space_before=Pt(12), space_after=Pt(6)):
        h = doc.add_heading(text, level=level)
        h.paragraph_format.space_before = space_before
        h.paragraph_format.space_after = space_after
        for run in h.runs:
            run.font.name = 'Segoe UI'
            run.font.color.rgb = primary_color if level == 1 else heading_color
            run.bold = True
        return h

    # Helper function to add styled paragraphs
    def add_styled_paragraph(text="", space_after=Pt(6), bold_prefix=None):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = space_after
        p.paragraph_format.line_spacing = 1.15
        
        if bold_prefix:
            run_prefix = p.add_run(bold_prefix)
            run_prefix.font.name = 'Calibri'
            run_prefix.font.size = Pt(11)
            run_prefix.font.color.rgb = text_color
            run_prefix.bold = True
            
        run = p.add_run(text)
        run.font.name = 'Calibri'
        run.font.size = Pt(11)
        run.font.color.rgb = text_color
        return p

    # --- TITLE PAGE ---
    # Add spacing at top
    for _ in range(3):
        doc.add_paragraph()

    # Title
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_title = p_title.add_run("INSIGHTX")
    run_title.font.name = 'Segoe UI'
    run_title.font.size = Pt(36)
    run_title.bold = True
    run_title.font.color.rgb = primary_color

    # Subtitle
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_after = Pt(36)
    run_sub = p_sub.add_run("Autonomous Multi-Agent AI Deep Research Platform\nSystem Architecture & Technical Manual")
    run_sub.font.name = 'Segoe UI'
    run_sub.font.size = Pt(14)
    run_sub.italic = True
    run_sub.font.color.rgb = text_color

    # Spacer
    for _ in range(8):
        doc.add_paragraph()

    # Metadata
    p_meta = doc.add_paragraph()
    p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_meta.paragraph_format.line_spacing = 1.3
    
    metadata = [
        ("Prepared For: ", "Enterprise AI Analytics Integration"),
        ("Prepared By: ", "InsightX Engineering Group"),
        ("Runtimes & SDKs: ", "Next.js 15, React 19, Context.dev API"),
        ("Date of Issuance: ", datetime.date.today().strftime("%B %d, %Y")),
        ("Version: ", "1.0.0 (Release-Ready)")
    ]
    
    for label, val in metadata:
        run_l = p_meta.add_run(label)
        run_l.bold = True
        run_l.font.name = 'Calibri'
        run_l.font.size = Pt(10)
        run_l.font.color.rgb = text_color
        
        run_v = p_meta.add_run(val + "\n")
        run_v.font.name = 'Calibri'
        run_v.font.size = Pt(10)
        run_v.font.color.rgb = text_color

    # Page Break
    doc.add_page_break()

    # --- SECTION 1: EXECUTIVE SUMMARY ---
    add_styled_heading("1. Executive Summary", level=1, space_before=Pt(18))
    add_styled_paragraph(
        "InsightX is an enterprise-grade, full-stack AI-driven Deep Research intelligence engine. "
        "The platform bridges natural language interfaces with real-time web databases to synthesize "
        "comprehensive, high-fidelity analytics dashboards instantly. It resolves the core challenge "
        "of traditional search utilities by automating the sequential workflow of query planning, web scraping, "
        "metric validation, and dataset synthesis."
    )
    add_styled_paragraph(
        "Powered by Context.dev APIs and integrated with cognitive language models, InsightX eliminates "
        "data latency and bias by cross-referencing findings across multiple independent digital publications. "
        "The final result provides executive summaries, Recharts visualizations, interactive structured datasets, "
        "and a visual cognitive timeline tracing the multi-agent decision chain."
    )

    # --- SECTION 2: SYSTEM ARCHITECTURE ---
    add_styled_heading("2. System Architecture & Tech Stack", level=1)
    add_styled_paragraph(
        "The system follows a modern, full-stack Next.js App Router architecture. The backend is modularly "
        "isolated into an agent coordination layer, communicating with the frontend using Server-Sent Events (SSE) "
        "to stream incremental progress logs and text chunks."
    )

    # Tech Stack Table
    table = doc.add_table(rows=1, cols=3)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Layer'
    hdr_cells[1].text = 'Technologies'
    hdr_cells[2].text = 'Implementation Purpose'
    
    for cell in hdr_cells:
        cell.paragraphs[0].runs[0].bold = True
        cell.paragraphs[0].runs[0].font.name = 'Segoe UI'
        cell.paragraphs[0].runs[0].font.size = Pt(10)

    tech_stack = [
        ("Frontend UI", "Next.js 15, React 19, Tailwind CSS v4, Lucide React, Framer Motion", "Premium responsive glassmorphism client interface."),
        ("Data Visualization", "Recharts", "Interactive Area, Line, and Bar graphs of extracted trends."),
        ("Backend Services", "Next.js Route Handlers (Node.js & TypeScript)", "Server-Sent Events streaming pipeline."),
        ("Deep Research Index", "Context.dev Search & Scrape REST API", "Real-time web queries and Markdown conversions of URLs."),
        ("Cognitive Engine", "OpenAI GPT-4o-mini & Fallback Heuristic Extractor", "Dual-mode planning, fact validation, and JSON synthesis.")
    ]

    for layer, tech, purpose in tech_stack:
        row_cells = table.add_row().cells
        row_cells[0].text = layer
        row_cells[1].text = tech
        row_cells[2].text = purpose
        for cell in row_cells:
            cell.paragraphs[0].runs[0].font.name = 'Calibri'
            cell.paragraphs[0].runs[0].font.size = Pt(9.5)

    doc.add_paragraph() # spacing

    # --- SECTION 3: MULTI-AGENT PIPELINE ---
    add_styled_heading("3. Multi-Agent Pipeline Specifications", level=1)
    add_styled_paragraph(
        "The core intelligence of InsightX is divided into four autonomous cognitive agents, working in "
        "a sequential workflow to refine raw internet documents into validated knowledge."
    )

    add_styled_heading("3.1 Planning Agent", level=2)
    add_styled_paragraph(
        "The Planning Agent analyzes the user's natural language input. It breaks down the main inquiry "
        "into 3 to 4 technical sub-questions and outlines the required quantitative evidence (such as sales counts, "
        "financial margins, or growth percentages) needed to form a complete answer."
    )

    add_styled_heading("3.2 Web Research Agent", level=2)
    add_styled_paragraph(
        "The Research Agent queries the Context.dev web search index using the formulated questions. "
        "It retrieves matching URLs and scrapes their contents in parallel using the Context.dev Markdown "
        "Scraper API (`/v1/web/scrape/markdown`). This returns clean, readable markdown without script tags or advertisements, "
        "and links favicons dynamically using domain identifiers."
    )

    add_styled_heading("3.3 Validation Agent", level=2)
    add_styled_paragraph(
        "The Validation Agent compares text segments from the gathered webpages. It evaluates the credibility "
        "of sources, checks for numerical contradictions (e.g. conflicting revenue estimates), and assigns "
        "an overall confidence score (0-100%) based on source consensus and recency."
    )

    add_styled_heading("3.4 Data Synthesis Agent", level=2)
    add_styled_paragraph(
        "The Synthesis Agent structures the validated information into a final report. It generates a markdown "
        "Executive Summary, extracts numerical trends into JSON arrays compatible with Recharts graph elements, "
        "compiles a structured data table, and creates a logical reasoning timeline tracing the system's thoughts."
    )

    # --- SECTION 4: API STREAMING SPECIFICATION ---
    add_styled_heading("4. API Streaming Protocol (/api/research)", level=1)
    add_styled_paragraph(
        "The backend route handler uses a ReadableStream to stream real-time JSON events to the client. "
        "The parser is CRLF-immune to support seamless execution across Windows and UNIX environments."
    )

    add_styled_paragraph(bold_prefix="• event: progress  ", text="Sends current step, status message, and detail logs for the timeline.")
    add_styled_paragraph(bold_prefix="• event: chunk     ", text="Streams text fragments of the Executive Summary as they are generated.")
    add_styled_paragraph(bold_prefix="• event: result    ", text="Sends the complete, structured ResearchResult JSON payload containing metrics, charts, and sources.")
    add_styled_paragraph(bold_prefix="• event: error     ", text="Broadcasts pipeline runtime failures or connection timeouts.")

    # --- SECTION 5: INSTALLATION GUIDE ---
    add_styled_heading("5. Developer Setup & Operations", level=1)
    add_styled_paragraph(
        "InsightX is self-contained. Follow these steps to boot the platform locally:"
    )
    
    add_styled_paragraph(bold_prefix="1. Environment Check: ", text="Verify that the local Node.js v20.x or v22.x LTS binaries are added to your terminal environment.")
    add_styled_paragraph(bold_prefix="2. Dependency Setup: ", text="Run `npm install` inside the `insightx` directory to install dependencies (React 19, Framer Motion, Recharts, Lucide React).")
    add_styled_paragraph(bold_prefix="3. Launch Dev Server: ", text="Run `npm run dev` to start the Turbopack server. Open `http://localhost:3000` in your browser.")
    add_styled_paragraph(bold_prefix="4. Optional Credentials: ", text="Open the Settings menu in the sidebar and enter your `OPENAI_API_KEY` to unlock full cognitive LLM capabilities. Leave blank to run on the local heuristic scraper engine.")

    # Footer/End note
    doc.add_paragraph()
    p_end = doc.add_paragraph()
    p_end.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run_end = p_end.add_run("--- End of Document ---")
    run_end.italic = True
    run_end.font.size = Pt(9.5)
    run_end.font.color.rgb = text_color

    # Save Document
    filename = "C:\\Users\\nithi\\.gemini\\antigravity\\scratch\\insightx\\InsightX_Architecture_Document.docx"
    doc.save(filename)
    print(f"Document saved successfully at {filename}!")

if __name__ == "__main__":
    create_documentation()
