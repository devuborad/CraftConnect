import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    # 16:9 Widescreen standard
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6] # completely blank layout

    # Color Palette Constants
    NAVY_DARK = RGBColor(15, 37, 74)       # #0F254A - Deep Official SIH Navy
    NAVY_MID = RGBColor(26, 54, 93)        # #1A365D - Slate Navy
    BLUE_SIH = RGBColor(20, 85, 160)       # #1455A0 - SIH Brand Blue
    BLUE_ACCENT = RGBColor(2, 132, 199)    # #0284C7 - Bright Accent Cyan/Blue
    BLUE_LIGHT_BG = RGBColor(240, 246, 255)# #F0F6FF - Soft Ice Blue Card Fill
    BG_SLATE = RGBColor(248, 250, 252)     # #F8FAFC - Main Slide Background
    WHITE = RGBColor(255, 255, 255)        # #FFFFFF - Crisp White
    CARD_BG = RGBColor(255, 255, 255)
    BORDER_LIGHT = RGBColor(226, 232, 240) # #E2E8F0 - Clean border
    BORDER_BLUE = RGBColor(186, 215, 250)  # #BAD7FA
    
    TEXT_DARK = RGBColor(15, 23, 42)       # #0F172A - Deep Slate 900
    TEXT_MUTED = RGBColor(71, 85, 105)     # #475569 - Slate 600
    TEXT_LIGHT = RGBColor(148, 163, 184)   # #94A3B8 - Slate 400
    
    GREEN_BADGE_BG = RGBColor(220, 252, 231) # #DCFCE7
    GREEN_BADGE_TXT = RGBColor(22, 101, 52)  # #166534
    
    BLUE_BADGE_BG = RGBColor(224, 242, 254)  # #E0F2FE
    BLUE_BADGE_TXT = RGBColor(7, 89, 133)    # #075985
    
    TERRACOTTA = RGBColor(194, 65, 12)       # #C2410C - Heritage Warm Accent

    def set_slide_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_SLATE
        bg.line.fill.background() # No border
        return bg

    def add_header(slide, slide_num_str, title_text, subtitle_text):
        # Header Container
        header_bar = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(0.4), Inches(12.133), Inches(0.95)
        )
        header_bar.fill.solid()
        header_bar.fill.fore_color.rgb = WHITE
        header_bar.line.color.rgb = BORDER_LIGHT
        header_bar.line.width = Pt(1)

        # SIH Category pill inside header (top right)
        pill = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(9.8), Inches(0.55), Inches(2.75), Inches(0.32)
        )
        pill.fill.solid()
        pill.fill.fore_color.rgb = BLUE_LIGHT_BG
        pill.line.color.rgb = BORDER_BLUE
        pill.line.width = Pt(0.75)
        tf_pill = pill.text_frame
        tf_pill.word_wrap = True
        tf_pill.margin_left = tf_pill.margin_right = tf_pill.margin_top = tf_pill.margin_bottom = 0
        p_pill = tf_pill.paragraphs[0]
        p_pill.alignment = PP_ALIGN.CENTER
        run_pill = p_pill.add_run()
        run_pill.text = "SIH26090 | Software | Slide " + slide_num_str
        run_pill.font.name = "Arial"
        run_pill.font.size = Pt(10)
        run_pill.font.bold = True
        run_pill.font.color.rgb = BLUE_SIH

        # Title and subtitle text
        tb = slide.shapes.add_textbox(Inches(0.8), Inches(0.45), Inches(8.8), Inches(0.85))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        
        p1 = tf.paragraphs[0]
        r1 = p1.add_run()
        r1.text = title_text
        r1.font.name = "Arial"
        r1.font.size = Pt(17)
        r1.font.bold = True
        r1.font.color.rgb = NAVY_DARK

        p2 = tf.add_paragraph()
        p2.space_before = Pt(3)
        r2 = p2.add_run()
        r2.text = subtitle_text
        r2.font.name = "Arial"
        r2.font.size = Pt(10.5)
        r2.font.color.rgb = TEXT_MUTED

    def add_card(slide, left, top, width, height, bg_color=WHITE, border_color=BORDER_LIGHT, border_width=1):
        card = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height)
        )
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        card.line.color.rgb = border_color
        card.line.width = Pt(border_width)
        return card

    # =========================================================================
    # SLIDE 1: TITLE PAGE
    # =========================================================================
    slide1 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide1)

    # Top SIH Official Strip
    top_strip = slide1.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(0.45), Inches(12.133), Inches(0.85)
    )
    top_strip.fill.solid()
    top_strip.fill.fore_color.rgb = NAVY_DARK
    top_strip.line.fill.background()
    
    tf_top = top_strip.text_frame
    tf_top.word_wrap = True
    p_top1 = tf_top.paragraphs[0]
    p_top1.alignment = PP_ALIGN.CENTER
    r_top1 = p_top1.add_run()
    r_top1.text = "SMART INDIA HACKATHON 2026 — IDEA PRESENTATION"
    r_top1.font.name = "Arial"
    r_top1.font.size = Pt(16)
    r_top1.font.bold = True
    r_top1.font.color.rgb = WHITE

    p_top2 = tf_top.add_paragraph()
    p_top2.alignment = PP_ALIGN.CENTER
    p_top2.space_before = Pt(2)
    r_top2 = p_top2.add_run()
    r_top2.text = "Ministry of Culture & Textiles | National Innovation Showcase"
    r_top2.font.name = "Arial"
    r_top2.font.size = Pt(10.5)
    r_top2.font.color.rgb = RGBColor(203, 213, 225)

    # Left Column Card: Problem Statement Metadata
    ps_card = add_card(slide1, 0.6, 1.45, 5.9, 4.35, WHITE, BORDER_BLUE, 1.5)
    tb_ps = slide1.shapes.add_textbox(Inches(0.85), Inches(1.65), Inches(5.4), Inches(3.95))
    tf_ps = tb_ps.text_frame
    tf_ps.word_wrap = True

    p = tf_ps.paragraphs[0]
    r = p.add_run()
    r.text = "OFFICIAL PROBLEM STATEMENT"
    r.font.name = "Arial"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = BLUE_SIH

    meta_items = [
        ("Problem Statement ID", "SIH26090"),
        ("Theme", "Heritage & Culture"),
        ("Category", "Software Edition"),
        ("Domain Focus", "Rural Artisan Empowerment & Direct E-Commerce Access")
    ]
    for label, val in meta_items:
        p = tf_ps.add_paragraph()
        p.space_before = Pt(7)
        r_lbl = p.add_run()
        r_lbl.text = f"• {label}: "
        r_lbl.font.name = "Arial"
        r_lbl.font.size = Pt(10.5)
        r_lbl.font.bold = True
        r_lbl.font.color.rgb = NAVY_DARK
        
        r_val = p.add_run()
        r_val.text = val
        r_val.font.name = "Arial"
        r_val.font.size = Pt(10.5)
        r_val.font.color.rgb = TEXT_DARK

    p_desc_lbl = tf_ps.add_paragraph()
    p_desc_lbl.space_before = Pt(10)
    r_dlbl = p_desc_lbl.add_run()
    r_dlbl.text = "Full Problem Statement Title:"
    r_dlbl.font.name = "Arial"
    r_dlbl.font.size = Pt(10.5)
    r_dlbl.font.bold = True
    r_dlbl.font.color.rgb = NAVY_DARK

    p_desc = tf_ps.add_paragraph()
    p_desc.space_before = Pt(3)
    r_dval = p_desc.add_run()
    r_dval.text = '"AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans"'
    r_dval.font.name = "Arial"
    r_dval.font.size = Pt(11)
    r_dval.font.bold = True
    r_dval.font.color.rgb = BLUE_ACCENT

    # Right Column Card: Project Title & Value Proposition
    proj_card = add_card(slide1, 6.7, 1.45, 6.033, 4.35, WHITE, BORDER_BLUE, 1.5)
    tb_proj = slide1.shapes.add_textbox(Inches(6.95), Inches(1.65), Inches(5.5), Inches(3.95))
    tf_proj = tb_proj.text_frame
    tf_proj.word_wrap = True

    p = tf_proj.paragraphs[0]
    r = p.add_run()
    r.text = "PROPOSED INNOVATION"
    r.font.name = "Arial"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = TERRACOTTA

    p_title = tf_proj.add_paragraph()
    p_title.space_before = Pt(5)
    r_title = p_title.add_run()
    r_title.text = "CraftConnect AI"
    r_title.font.name = "Arial"
    r_title.font.size = Pt(24)
    r_title.font.bold = True
    r_title.font.color.rgb = NAVY_DARK

    p_sub = tf_proj.add_paragraph()
    p_sub.space_before = Pt(2)
    r_sub = p_sub.add_run()
    r_sub.text = "AI-Powered Virtual Business Manager & Market Sourcing Platform for Rural Artisans"
    r_sub.font.name = "Arial"
    r_sub.font.size = Pt(11)
    r_sub.font.color.rgb = TEXT_MUTED

    proj_bullets = [
        "Multimodal Voice-to-Catalogue Engine (Gujarati, Hindi & English)",
        "Client-Side Studio Lighting & Image Enhancement Pipeline",
        "Living-Wage Algorithmic Pricing Engine with 100% Artisan Control",
        "Direct B2B Sourcing Hub with Real-Time Bulk Negotiation"
    ]
    for b in proj_bullets:
        p_b = tf_proj.add_paragraph()
        p_b.space_before = Pt(6)
        r_b = p_b.add_run()
        r_b.text = f"✓  {b}"
        r_b.font.name = "Arial"
        r_b.font.size = Pt(10)
        r_b.font.color.rgb = TEXT_DARK

    # Bottom Team Information Card
    team_card = add_card(slide1, 0.6, 5.95, 12.133, 1.15, BLUE_LIGHT_BG, BORDER_BLUE, 1)
    tb_team = slide1.shapes.add_textbox(Inches(0.8), Inches(6.02), Inches(11.7), Inches(1.0))
    tf_team = tb_team.text_frame
    tf_team.word_wrap = True

    p_t1 = tf_team.paragraphs[0]
    r_t1 = p_t1.add_run()
    r_t1.text = "TEAM NAME: The Debuggers   |   TEAM ID: [TEAM ID]   |   TEAM LEADER: Devu Borad"
    r_t1.font.name = "Arial"
    r_t1.font.size = Pt(11.5)
    r_t1.font.bold = True
    r_t1.font.color.rgb = NAVY_DARK

    p_t2 = tf_team.add_paragraph()
    p_t2.space_before = Pt(4)
    r_t2 = p_t2.add_run()
    r_t2.text = "Team Members: Sutariya Kirtan  •  Shiroya Meet Hasmukhbhai  •  Koladiya Dax  •  Sonani Avadh  •  Angel Merchant"
    r_t2.font.name = "Arial"
    r_t2.font.size = Pt(10.5)
    r_t2.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 2: IDEA TITLE & SOLUTION OVERVIEW
    # =========================================================================
    slide2 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide2)
    add_header(
        slide2, "2/6",
        "IDEA TITLE: CRAFTCONNECT AI — SYSTEM OVERVIEW",
        "Empowering rural artisans via multimodal AI cataloging, intelligent fair pricing, and direct B2B market linkage"
    )

    # Top Flowchart Banner
    flow_box = add_card(slide2, 0.6, 1.45, 12.133, 0.62, BLUE_LIGHT_BG, BORDER_BLUE, 1)
    tb_flow = slide2.shapes.add_textbox(Inches(0.7), Inches(1.48), Inches(11.9), Inches(0.55))
    tf_flow = tb_flow.text_frame
    tf_flow.word_wrap = True
    p_flow = tf_flow.paragraphs[0]
    p_flow.alignment = PP_ALIGN.CENTER
    
    flow_steps = [
        "📷 Photo", "➔", "✨ AI Enhance", "➔", "🎙️ Voice Input", "➔", 
        "🧠 Smart Catalogue", "➔", "💰 Fair Pricing", "➔", "✓ Approval", "➔", "🛍️ Marketplace & B2B"
    ]
    for step in flow_steps:
        r = p_flow.add_run()
        r.text = f" {step} "
        r.font.name = "Arial"
        r.font.size = Pt(10.5)
        if step == "➔":
            r.font.bold = True
            r.font.color.rgb = BLUE_ACCENT
        elif "✓" in step or "🧠" in step:
            r.font.bold = True
            r.font.color.rgb = NAVY_DARK
        else:
            r.font.bold = True
            r.font.color.rgb = TEXT_DARK

    # 4 Main Solution Pillars (2x2 Grid or 4 Columns)
    cols = [
        {
            "title": "1. AI IMAGE ENHANCER",
            "tag": "✓ Implemented / ➔ Ext.",
            "points": [
                "Raw Smartphone Capture: Optimized for rural lighting & background clutter",
                "Canvas Studio Engine: Client-side contrast, exposure & color balance boost [Implemented]",
                "AI Framing & Cleanup: Background cleanup & aspect ratio normalization [Planned Ext.]",
                "Craft Authenticity Verification: Visual pattern indexing for GI/handicrafts"
            ]
        },
        {
            "title": "2. MULTILINGUAL CATALOGUER",
            "tag": "✓ Implemented Prototype",
            "points": [
                "Vernacular Voice-to-Text: Continuous speech input in Gujarati & Hindi (Web Speech API)",
                "Multimodal Gemini AI: Automatically extracts material, craft type & dimensions",
                "Dual-Language Generation: Creates professional English + Hindi product descriptions",
                "Automated SEO Metadata: Generates global buyer search tags automatically"
            ]
        },
        {
            "title": "3. DYNAMIC PRICING ASSISTANT",
            "tag": "✓ Implemented Prototype",
            "points": [
                "Living-Wage Benchmarking: Raw materials + labor hours + tool depreciation",
                "3-Tier Price Calculator: Floor minimum price, B2B wholesale rate, suggested retail",
                "Transparent AI Reasoning: Multilingual explanation of labor-based valuation",
                "100% Artisan Control: Final price recommendation with manual price override"
            ]
        },
        {
            "title": "4. DIRECT MARKET LINKAGE",
            "tag": "✓ Implemented / ➔ Ext.",
            "points": [
                "Continuous Digital Channel: Year-round sales replacing dependence on periodic fairs",
                "B2B Bulk Sourcing Hub: Real-time price negotiation, counter-offers & RFQ orders",
                "Live Inventory Valuation: Automatic stock deduction & dynamic PDF catalogue audit",
                "ONDC / GeM Integration: Proposed government marketplace connector [Planned Ext.]"
            ]
        }
    ]

    card_w = 2.92
    card_h = 3.65
    gap = 0.15
    start_x = 0.6
    card_y = 2.15

    for i, col in enumerate(cols):
        cx = start_x + i * (card_w + gap)
        c_shape = add_card(slide2, cx, card_y, card_w, card_h, WHITE, BORDER_LIGHT, 1)
        
        # Pillar Title Banner
        tb_col = slide2.shapes.add_textbox(Inches(cx + 0.1), Inches(card_y + 0.1), Inches(card_w - 0.2), Inches(card_h - 0.2))
        tf_col = tb_col.text_frame
        tf_col.word_wrap = True
        
        p_t = tf_col.paragraphs[0]
        r_t = p_t.add_run()
        r_t.text = col["title"]
        r_t.font.name = "Arial"
        r_t.font.size = Pt(10.5)
        r_t.font.bold = True
        r_t.font.color.rgb = NAVY_DARK

        p_tag = tf_col.add_paragraph()
        p_tag.space_before = Pt(2)
        r_tag = p_tag.add_run()
        r_tag.text = col["tag"]
        r_tag.font.name = "Arial"
        r_tag.font.size = Pt(9)
        r_tag.font.bold = True
        r_tag.font.color.rgb = BLUE_SIH if "Prototype" in col["tag"] else TERRACOTTA

        for pt in col["points"]:
            p_pt = tf_col.add_paragraph()
            p_pt.space_before = Pt(5)
            r_pt = p_pt.add_run()
            r_pt.text = f"• {pt}"
            r_pt.font.name = "Arial"
            r_pt.font.size = Pt(8.5)
            r_pt.font.color.rgb = TEXT_DARK

    # Bottom Callout: SIH26090 Alignment Strip
    btm_card = add_card(slide2, 0.6, 5.9, 12.133, 1.15, WHITE, BORDER_BLUE, 1)
    tb_btm = slide2.shapes.add_textbox(Inches(0.8), Inches(5.95), Inches(11.7), Inches(1.0))
    tf_btm = tb_btm.text_frame
    tf_btm.word_wrap = True

    p_b1 = tf_btm.paragraphs[0]
    r_b1 = p_b1.add_run()
    r_b1.text = "HOW CRAFTCONNECT AI DIRECTLY SOLVES SIH26090 PROBLEM OBJECTIVES:"
    r_b1.font.name = "Arial"
    r_b1.font.size = Pt(10.5)
    r_b1.font.bold = True
    r_b1.font.color.rgb = BLUE_SIH

    alignment_pts = [
        "1. Eliminates Digital Literacy Barrier: Voice input in native tongue replaces English typing.",
        "2. Eradicates Studio Photography Cost: Smartphone photos enhanced automatically for e-commerce.",
        "3. Prevents Artisan Under-Pricing: Algorithmic cost-plus living wage models protect fair income.",
        "4. Year-Round Market Reach: Direct buyer negotiation replaces middleman commissions & seasonal fair reliance."
    ]
    for apt in alignment_pts:
        p_a = tf_btm.add_paragraph()
        p_a.space_before = Pt(2)
        r_a = p_a.add_run()
        r_a.text = apt
        r_a.font.name = "Arial"
        r_a.font.size = Pt(8.8)
        r_a.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 3: TECHNICAL APPROACH
    # =========================================================================
    slide3 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide3)
    add_header(
        slide3, "3/6",
        "TECHNICAL APPROACH: 3-TIER ARCHITECTURE & AI PIPELINE",
        "Modular decoupled frontend, RESTful business orchestration, and multimodal Gemini AI intelligence"
    )

    # 3 Layer Cards
    layers = [
        {
            "layer_name": "LAYER 1: USER & MOBILE EXPERIENCE (FRONTEND)",
            "tech": "React 18 / React Native (Planned) | TypeScript | Vite | Tailwind CSS | Web Speech API",
            "points": [
                "Vernacular Voice Engine: Browser Web Speech API (`gu-IN`, `hi-IN`, `en-IN`) for zero-typing interaction [Implemented]",
                "Canvas Image Processing: Real-time client-side filter engine for exposure & color balance [Implemented]",
                "Role-Based Portals: Distinct Artisan Studio, Buyer Storefront, and Admin Dashboards [Implemented]",
                "Cross-Platform Native App: Camera hardware access & offline-ready mobile wrapper [Planned Extension]"
            ]
        },
        {
            "layer_name": "LAYER 2: APPLICATION BACKEND & ORCHESTRATION (MIDDLEWARE)",
            "tech": "Node.js 20+ | Express.js | TypeScript | JWT RBAC | Connection Pooling | REST APIs",
            "points": [
                "Modular REST Architecture: 12 controller routes handling Auth, Products, Inquiries, and AI services [Implemented]",
                "Security & Access Control: Stateless JWT authentication (7-day validity) and bcrypt password hashing [Implemented]",
                "Atomic Transactions: ACID transaction handlers for stock deduction, inquiry negotiation & PDF audits [Implemented]",
                "Resilience Fallback Engine: Graceful cloud-to-local persistence fallback ensuring 100% demo uptime [Implemented]"
            ]
        },
        {
            "layer_name": "LAYER 3: DATA PERSISTENCE & MULTIMODAL AI INTELLIGENCE",
            "tech": "MySQL 8.0+ | Google Gemini 2.5 Flash | Gemini Vision | Cloud Object Storage",
            "points": [
                "Relational Persistence: Normalized 12-table MySQL schema with foreign keys, cascades & indexes [Implemented]",
                "Gemini 2.5 Flash: Voice-story parsing, craft extraction & bilingual description generation [Implemented]",
                "Fair-Trade Pricing Engine: Algorithmic cost-plus living wage and B2B wholesale estimation [Implemented]",
                "Cloud Media Storage: High-resolution CDN image storage and background removal API [Planned Extension]"
            ]
        }
    ]

    ly_h = 1.32
    ly_gap = 0.12
    ly_start_y = 1.45

    for i, ly in enumerate(layers):
        curr_y = ly_start_y + i * (ly_h + ly_gap)
        l_card = add_card(slide3, 0.6, curr_y, 8.0, ly_h, WHITE, BORDER_LIGHT, 1)
        
        tb_l = slide3.shapes.add_textbox(Inches(0.75), Inches(curr_y + 0.08), Inches(7.7), Inches(ly_h - 0.16))
        tf_l = tb_l.text_frame
        tf_l.word_wrap = True

        p_lh = tf_l.paragraphs[0]
        r_lh = p_lh.add_run()
        r_lh.text = ly["layer_name"]
        r_lh.font.name = "Arial"
        r_lh.font.size = Pt(10)
        r_lh.font.bold = True
        r_lh.font.color.rgb = NAVY_DARK

        p_t = tf_l.add_paragraph()
        p_t.space_before = Pt(1)
        r_t = p_t.add_run()
        r_t.text = f"Tech: {ly['tech']}"
        r_t.font.name = "Arial"
        r_t.font.size = Pt(8.5)
        r_t.font.bold = True
        r_t.font.color.rgb = BLUE_SIH

        for pt in ly["points"]:
            p_pt = tf_l.add_paragraph()
            p_pt.space_before = Pt(2)
            r_pt = p_pt.add_run()
            r_pt.text = f"• {pt}"
            r_pt.font.name = "Arial"
            r_pt.font.size = Pt(8)
            r_pt.font.color.rgb = TEXT_DARK

    # Right Column: End-to-End Technical Workflow Box
    flow_card = add_card(slide3, 8.75, 1.45, 3.983, 4.2, BLUE_LIGHT_BG, BORDER_BLUE, 1)
    tb_r = slide3.shapes.add_textbox(Inches(8.9), Inches(1.55), Inches(3.68), Inches(4.0))
    tf_r = tb_r.text_frame
    tf_r.word_wrap = True

    p_rt = tf_r.paragraphs[0]
    r_rt = p_rt.add_run()
    r_rt.text = "DATA & INFERENCE WORKFLOW"
    r_rt.font.name = "Arial"
    r_rt.font.size = Pt(11)
    r_rt.font.bold = True
    r_rt.font.color.rgb = NAVY_DARK

    tech_flow_steps = [
        ("Artisan Input", "Photo Upload + Vernacular Voice (gu/hi)"),
        ("Frontend Capture", "Web Speech STT + Canvas Preprocessing"),
        ("REST API Layer", "Express Router -> JWT Auth -> Controller"),
        ("Gemini AI Core", "Multimodal Analysis & Bilingual JSON Gen"),
        ("Pricing Engine", "Living-Wage Floor & B2B Bracket Calculation"),
        ("Human Approval", "Artisan Reviews & Modifies Pricing/Details"),
        ("MySQL DB", "ACID Commit to Products & Inventory Tables"),
        ("Buyer Sourcing", "Direct B2B Negotiation & Digital Cart Orders")
    ]
    for step_num, (step_t, step_d) in enumerate(tech_flow_steps, 1):
        p_s = tf_r.add_paragraph()
        p_s.space_before = Pt(3)
        r_st = p_s.add_run()
        r_st.text = f"[{step_num}] {step_t}: "
        r_st.font.name = "Arial"
        r_st.font.size = Pt(8.5)
        r_st.font.bold = True
        r_st.font.color.rgb = BLUE_SIH

        r_sd = p_s.add_run()
        r_sd.text = step_d
        r_sd.font.name = "Arial"
        r_sd.font.size = Pt(8)
        r_sd.font.color.rgb = TEXT_DARK

    # Bottom Technology Purpose Matrix
    t_matrix = add_card(slide3, 0.6, 5.78, 12.133, 1.25, WHITE, BORDER_LIGHT, 1)
    tb_m = slide3.shapes.add_textbox(Inches(0.75), Inches(5.82), Inches(11.8), Inches(1.15))
    tf_m = tb_m.text_frame
    tf_m.word_wrap = True

    p_mt = tf_m.paragraphs[0]
    r_mt = p_mt.add_run()
    r_mt.text = "CORE TECHNOLOGY PURPOSE MATRIX (MAPPING REPOSITORY STACK TO SIH REQUIREMENTS):"
    r_mt.font.name = "Arial"
    r_mt.font.size = Pt(9.5)
    r_mt.font.bold = True
    r_mt.font.color.rgb = NAVY_DARK

    mappings = [
        ("React + TypeScript", "Delivers responsive, low-literacy intuitive UI and client-side canvas studio filters"),
        ("Node.js + Express", "Handles asynchronous REST business logic, authentication, order orchestration & API security"),
        ("MySQL 8.0+", "Ensures relational ACID data consistency across artisans, products, pricing records & RFQs"),
        ("Google Gemini AI", "Powers multimodal craft analysis, bilingual translation (English/Hindi), and fair-wage estimation"),
        ("Web Speech API", "Enables voice-driven vernacular onboarding without requiring complex keyboard typing")
    ]
    for tech, purp in mappings:
        p_map = tf_m.add_paragraph()
        p_map.space_before = Pt(1.5)
        r_tech = p_map.add_run()
        r_tech.text = f"• {tech} ➔ "
        r_tech.font.name = "Arial"
        r_tech.font.size = Pt(8.3)
        r_tech.font.bold = True
        r_tech.font.color.rgb = BLUE_SIH

        r_purp = p_map.add_run()
        r_purp.text = purp
        r_purp.font.name = "Arial"
        r_purp.font.size = Pt(8.3)
        r_purp.font.color.rgb = TEXT_DARK

    # =========================================================================
    # SLIDE 4: FEASIBILITY AND VIABILITY
    # =========================================================================
    slide4 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide4)
    add_header(
        slide4, "4/6",
        "FEASIBILITY AND VIABILITY: RISK MITIGATION & ENGINEERING ROBUSTNESS",
        "Pragmatic human-in-the-loop design, low-resource optimization, and comprehensive fail-safes"
    )

    # Left Column: Technical & Operational Feasibility
    feas_card = add_card(slide4, 0.6, 1.45, 4.0, 5.6, WHITE, BORDER_LIGHT, 1)
    tb_feas = slide4.shapes.add_textbox(Inches(0.75), Inches(1.55), Inches(3.7), Inches(5.4))
    tf_feas = tb_feas.text_frame
    tf_feas.word_wrap = True

    p_ft = tf_feas.paragraphs[0]
    r_ft = p_ft.add_run()
    r_ft.text = "TECHNICAL & OPERATIONAL FEASIBILITY"
    r_ft.font.name = "Arial"
    r_ft.font.size = Pt(11)
    r_ft.font.bold = True
    r_ft.font.color.rgb = NAVY_DARK

    feas_points = [
        ("Zero Specialized Hardware Needed", "Runs on standard entry-level Android smartphones with standard cameras and web browsers."),
        ("Micro-Service AI Decoupling", "AI services run asynchronously via lightweight JSON payloads without blocking backend transactions."),
        ("Relational Data Integrity", "ACID MySQL engine ensures zero inventory discrepancy during simultaneous bulk buyer inquiries."),
        ("Cost-Efficient Model Inference", "Gemini 2.5 Flash provides sub-second multimodal latency at minimal per-token inference cost."),
        ("Human-in-the-Loop Philosophy", "AI acts strictly as a recommender; the artisan retains complete authority to review, edit, or reject outputs.")
    ]
    for title, desc in feas_points:
        p_fp = tf_feas.add_paragraph()
        p_fp.space_before = Pt(8)
        r_fpt = p_fp.add_run()
        r_fpt.text = f"✓ {title}\n"
        r_fpt.font.name = "Arial"
        r_fpt.font.size = Pt(9)
        r_fpt.font.bold = True
        r_fpt.font.color.rgb = BLUE_SIH

        r_fpd = p_fp.add_run()
        r_fpd.text = desc
        r_fpd.font.name = "Arial"
        r_fpd.font.size = Pt(8.5)
        r_fpd.font.color.rgb = TEXT_DARK

    # Right Section: Potential Challenges vs. Engineering Mitigation (Table / Matrix)
    matrix_card = add_card(slide4, 4.8, 1.45, 7.933, 5.6, WHITE, BORDER_BLUE, 1)
    tb_mat = slide4.shapes.add_textbox(Inches(4.95), Inches(1.55), Inches(7.6), Inches(5.4))
    tf_mat = tb_mat.text_frame
    tf_mat.word_wrap = True

    p_mt = tf_mat.paragraphs[0]
    r_mt = p_mt.add_run()
    r_mt.text = "CHALLENGES & MITIGATION MATRIX (SIH26090 PRODUCTION READINESS)"
    r_mt.font.name = "Arial"
    r_mt.font.size = Pt(11)
    r_mt.font.bold = True
    r_mt.font.color.rgb = NAVY_DARK

    challenges = [
        ("Regional Accent & Dialect Errors", 
         "Artisans may have varying local dialects.", 
         "Editable UI chips allow 1-click manual editing + visual preview confirmation before publishing."),
        ("AI Hallucinations in Craft Specs", 
         "LLM may misidentify exact handloom weave.", 
         "Strict JSON schema response validation + mandatory Artisan Approval Gate prior to marketplace indexing."),
        ("Unrealistic Pricing Estimates", 
         "Market volatility might skew pricing.", 
         "Algorithmic cost-plus living wage model with transparent breakdowns & full artisan manual override."),
        ("Sub-Optimal Lighting in Rural Huts", 
         "Dim village workshop lighting hurts appeal.", 
         "Dual canvas pre-processing filters normalize contrast, exposure & color warmth before upload."),
        ("Low Digital Literacy of Artisans", 
         "Complex e-commerce dashboards intimidate users.", 
         "Icon-first, high-contrast UI with vernacular voice guidance and zero mandatory English typing."),
        ("Intermittent Rural Internet Drops", 
         "Spotty 2G/3G connectivity during upload.", 
         "Optimistic UI updates, hybrid local storage caching, and automated request retry queues.")
    ]

    for ch_title, ch_desc, mit_desc in challenges:
        p_c = tf_mat.add_paragraph()
        p_c.space_before = Pt(6)
        
        r_ct = p_c.add_run()
        r_ct.text = f"• Challenge: {ch_title} "
        r_ct.font.name = "Arial"
        r_ct.font.size = Pt(8.8)
        r_ct.font.bold = True
        r_ct.font.color.rgb = TERRACOTTA

        p_m = tf_mat.add_paragraph()
        p_m.space_before = Pt(1)
        r_m = p_m.add_run()
        r_m.text = f"  ➔ Mitigation: {mit_desc}"
        r_m.font.name = "Arial"
        r_m.font.size = Pt(8.5)
        r_m.font.color.rgb = TEXT_DARK

    # =========================================================================
    # SLIDE 5: IMPACT AND BENEFITS
    # =========================================================================
    slide5 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide5)
    add_header(
        slide5, "5/6",
        "IMPACT AND BENEFITS: SOCIO-ECONOMIC & CULTURAL VALUE",
        "Transforming unorganized artisanal craft clusters into thriving, self-reliant digital micro-enterprises"
    )

    # Top Target Stakeholders Ribbon
    stake_card = add_card(slide5, 0.6, 1.45, 12.133, 0.7, BLUE_LIGHT_BG, BORDER_BLUE, 1)
    tb_st = slide5.shapes.add_textbox(Inches(0.75), Inches(1.48), Inches(11.8), Inches(0.6))
    tf_st = tb_st.text_frame
    tf_st.word_wrap = True

    p_st = tf_st.paragraphs[0]
    r_st1 = p_st.add_run()
    r_st1.text = "PRIMARY BENEFICIARIES: "
    r_st1.font.name = "Arial"
    r_st1.font.size = Pt(10)
    r_st1.font.bold = True
    r_st1.font.color.rgb = NAVY_DARK

    r_st2 = p_st.add_run()
    r_st2.text = "7M+ Rural Artisans, Handloom Weavers, Tribal Potters & Women-led SHGs   |   "
    r_st2.font.name = "Arial"
    r_st2.font.size = Pt(10)
    r_st2.font.color.rgb = BLUE_SIH

    r_st3 = p_st.add_run()
    r_st3.text = "SECONDARY: B2B Boutique Buyers, Exporters & Conscious Consumers"
    r_st3.font.name = "Arial"
    r_st3.font.size = Pt(10)
    r_st3.font.color.rgb = TEXT_MUTED

    # 3 Pillar Impact Cards
    impact_pillars = [
        {
            "title": "SOCIAL IMPACT & INCLUSION",
            "points": [
                "Digital Equity: Breaks the barrier of English fluency; enables illiterate/semi-literate artisans to list products via voice.",
                "Gender Empowerment: Supports home-based female craft makers with independent digital identity and fair direct revenue.",
                "Self-Reliance (Atmanirbhar Bharat): Eliminates reliance on exploitative middlemen and predatory local intermediaries."
            ]
        },
        {
            "title": "ECONOMIC SUSTAINABILITY",
            "points": [
                "365-Day Continuous Revenue: Replaces periodic 3-day exhibition dependency with permanent digital discovery.",
                "Living Wage Protection: Fair-trade cost algorithms ensure artisans never price below sustainable labor wages.",
                "Direct B2B Market Access: Enables wholesale bulk inquiries and negotiated orders directly with urban retailers."
            ]
        },
        {
            "title": "HERITAGE PRESERVATION",
            "points": [
                "Digital Archival of Crafts: Protects indigenous Indian art forms (Patola, Terracotta, etc.) with rich storytelling.",
                "Authenticity & GI-Tag Recognition: Promotes provenance awareness among domestic and global international buyers.",
                "Inter-Generational Continuity: Makes traditional crafts economically viable for younger rural generations."
            ]
        }
    ]

    imp_w = 3.9
    imp_h = 3.1
    imp_gap = 0.21
    imp_y = 2.25

    for i, p_info in enumerate(impact_pillars):
        ix = 0.6 + i * (imp_w + imp_gap)
        i_card = add_card(slide5, ix, imp_y, imp_w, imp_h, WHITE, BORDER_LIGHT, 1)
        
        tb_i = slide5.shapes.add_textbox(Inches(ix + 0.15), Inches(imp_y + 0.15), Inches(imp_w - 0.3), Inches(imp_h - 0.3))
        tf_i = tb_i.text_frame
        tf_i.word_wrap = True

        p_it = tf_i.paragraphs[0]
        r_it = p_it.add_run()
        r_it.text = p_info["title"]
        r_it.font.name = "Arial"
        r_it.font.size = Pt(11)
        r_it.font.bold = True
        r_it.font.color.rgb = NAVY_DARK

        for pt in p_info["points"]:
            p_ipt = tf_i.add_paragraph()
            p_ipt.space_before = Pt(6)
            r_ipt = p_ipt.add_run()
            r_ipt.text = f"• {pt}"
            r_ipt.font.name = "Arial"
            r_ipt.font.size = Pt(8.8)
            r_ipt.font.color.rgb = TEXT_DARK

    # Bottom Before vs After Paradigm Shift Box
    shift_card = add_card(slide5, 0.6, 5.5, 12.133, 1.55, WHITE, BORDER_BLUE, 1)
    tb_sh = slide5.shapes.add_textbox(Inches(0.75), Inches(5.55), Inches(11.8), Inches(1.4))
    tf_sh = tb_sh.text_frame
    tf_sh.word_wrap = True

    p_sht = tf_sh.paragraphs[0]
    r_sht = p_sht.add_run()
    r_sht.text = "PARADIGM SHIFT: TRANSFORMATION IN THE ARTISAN VALUE CHAIN"
    r_sht.font.name = "Arial"
    r_sht.font.size = Pt(10)
    r_sht.font.bold = True
    r_sht.font.color.rgb = BLUE_SIH

    p_bef = tf_sh.add_paragraph()
    p_bef.space_before = Pt(3)
    r_bt = p_bef.add_run()
    r_bt.text = "• TRADITIONAL / BEFORE: "
    r_bt.font.name = "Arial"
    r_bt.font.size = Pt(8.8)
    r_bt.font.bold = True
    r_bt.font.color.rgb = TERRACOTTA

    r_bv = p_bef.add_run()
    r_bv.text = "Artisan  ➔  Exploitative Middlemen  ➔  Seasonal Local Fairs  ➔  Under-Valued Pricing (15–25% Margin)  ➔  Limited Geographic Reach"
    r_bv.font.name = "Arial"
    r_bv.font.size = Pt(8.8)
    r_bv.font.color.rgb = TEXT_DARK

    p_aft = tf_sh.add_paragraph()
    p_aft.space_before = Pt(3)
    r_at = p_aft.add_run()
    r_at.text = "• CRAFTCONNECT AI / AFTER: "
    r_at.font.name = "Arial"
    r_at.font.size = Pt(8.8)
    r_at.font.bold = True
    r_at.font.color.rgb = GREEN_BADGE_TXT

    r_av = p_aft.add_run()
    r_av.text = "Artisan  ➔  Voice/Photo AI Studio  ➔  Living-Wage Fair Pricing  ➔  Digital Marketplace & Direct B2B Sourcing  ➔  Year-Round Sustainable Income"
    r_av.font.name = "Arial"
    r_av.font.size = Pt(8.8)
    r_av.font.bold = True
    r_av.font.color.rgb = NAVY_DARK

    # =========================================================================
    # SLIDE 6: RESEARCH AND REFERENCES
    # =========================================================================
    slide6 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide6)
    add_header(
        slide6, "6/6",
        "RESEARCH AND REFERENCES: PROBLEM BACKING & TECHNICAL STANDARDS",
        "Grounded in Ministry of Textiles directives, peer-reviewed engineering standards & empirical testing"
    )

    # 4 Quadrants
    quads = [
        {
            "title": "1. PRIMARY PROBLEM DIRECTIVE",
            "items": [
                ("Smart India Hackathon 2026", "Problem Statement ID: SIH26090"),
                ("Problem Statement Title", '"AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans"'),
                ("Sponsoring Ministry / Sector", "Ministry of Culture & Textiles / Heritage & Culture Domain"),
                ("Target Stakeholder Directive", "Empowerment of unorganized weavers, potters, and traditional handicraft artisans across India")
            ]
        },
        {
            "title": "2. TECHNICAL & API SPECIFICATIONS",
            "items": [
                ("React 18 & TypeScript Framework", "Official React Architecture & Concurrent Rendering Specs (react.dev)"),
                ("Node.js & Express REST Standards", "Asynchronous Event Loop & RESTful Routing Standards (nodejs.org, expressjs.com)"),
                ("Google Gen AI SDK & Gemini API", "Gemini 2.5 Flash Multimodal & Vision Architecture Docs (ai.google.dev)"),
                ("W3C Web Speech API Specification", "Standard Web Speech API for Browser-Based Vernacular Recognition (w3c.github.io/speech-api)")
            ]
        },
        {
            "title": "3. SOCIO-ECONOMIC DOMAIN RESEARCH",
            "items": [
                ("Artisanal Supply Chain Inefficiencies", "Studies on middleman dependency and value loss in rural Indian craft clusters"),
                ("Voice-UI Interaction for Low Literacy", "Research on vernacular multimodal interfaces for non-English speaking micro-entrepreneurs"),
                ("Fair-Trade Wage Benchmarking", "Cost-plus living wage models and labor hour valuation methodologies for authentic handicrafts"),
                ("B2B Sourcing Friction in Handicrafts", "Analysis of buyer verification, bulk MOQ negotiations, and direct buyer-artisan linkages")
            ]
        },
        {
            "title": "4. PROTOTYPE EMPIRICAL VALIDATION",
            "items": [
                ("Multimodal AI Pipeline Testing", "Validated with 12+ authentic Indian craft categories (Patola, Terracotta, Bandhani, Blue Pottery)"),
                ("Vernacular Voice Recognition", "Speech-to-text accuracy verified across Gujarati, Hindi, and Indian English accents"),
                ("Living-Wage Pricing Model", "Validated pricing formulas ensuring realistic wholesale brackets and artisan profit margins"),
                ("Live End-to-End System Demo", "Verified complete lifecycle: Voice catalogue generation -> Pricing -> Sourcing RFQ -> PDF Audit")
            ]
        }
    ]

    q_w = 5.95
    q_h = 2.65
    q_gap_x = 0.23
    q_gap_y = 0.2

    for idx, q in enumerate(quads):
        row = idx // 2
        col = idx % 2
        qx = 0.6 + col * (q_w + q_gap_x)
        qy = 1.45 + row * (q_h + q_gap_y)
        
        q_card = add_card(slide6, qx, qy, q_w, q_h, WHITE, BORDER_LIGHT, 1)
        
        tb_q = slide6.shapes.add_textbox(Inches(qx + 0.15), Inches(qy + 0.12), Inches(q_w - 0.3), Inches(q_h - 0.24))
        tf_q = tb_q.text_frame
        tf_q.word_wrap = True

        p_qt = tf_q.paragraphs[0]
        r_qt = p_qt.add_run()
        r_qt.text = q["title"]
        r_qt.font.name = "Arial"
        r_qt.font.size = Pt(10.5)
        r_qt.font.bold = True
        r_qt.font.color.rgb = NAVY_DARK

        for label, detail in q["items"]:
            p_qi = tf_q.add_paragraph()
            p_qi.space_before = Pt(3.5)
            r_ql = p_qi.add_run()
            r_ql.text = f"• {label}: "
            r_ql.font.name = "Arial"
            r_ql.font.size = Pt(8.5)
            r_ql.font.bold = True
            r_ql.font.color.rgb = BLUE_SIH

            r_qd = p_qi.add_run()
            r_qd.text = detail
            r_qd.font.name = "Arial"
            r_qd.font.size = Pt(8.2)
            r_qd.font.color.rgb = TEXT_DARK

    output_path = r"c:\Users\Devu\OneDrive\Desktop\craft\CraftConnect_AI_SIH2026_Idea_Presentation.pptx"
    prs.save(output_path)
    print(f"Presentation saved successfully to: {output_path}")

if __name__ == "__main__":
    create_deck()
