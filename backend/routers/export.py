import io
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl import Workbook
from reportlab.lib.colors import Color

from auth import get_current_user, normalize_role, require_admin

from reportlab.lib import colors
from reportlab.lib.styles import (getSampleStyleSheet, ParagraphStyle)
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    Image,
)

from datetime import datetime
from database import get_db
from models.models import TransactionItem, User, Transaction, WasteType


router = APIRouter(
    prefix="/export",
    tags=["Export"]
)

LOGO_PATH = Path(__file__).resolve().parent.parent / "assets" / "logo-bsm21.png"


def excel_safe(value) -> str:
    """Cegah formula injection saat nilai teks dari user ditulis ke Excel."""
    if value is None:
        return ""
    text = str(value)
    if text.startswith(("=", "+", "-", "@", "\t", "\r")):
        return f"'{text}"
    return text


def _ensure_user_export_access(current_user: User, user_id: int) -> None:
    if normalize_role(current_user.role) != "admin" and current_user.id != user_id:
        raise HTTPException(
            status_code=403,
            detail="Akses ditolak: data nasabah lain tidak dapat diakses",
        )


@router.get("/excel")
def export_excel(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Laporan Bank Sampah"
    sheet["A1"] = "BANK SAMPAH MANYAR 21"
    sheet["A2"] = "Laporan Transaksi Bank Sampah"

    periode = ""
    if month and year:
        periode = f"Periode : {month:02d}/{year}"
    elif year:
        periode = f"Tahun : {year}"
    else:
        periode = "Semua Periode"

    sheet["A3"] = periode
    sheet["A4"] = (f"Tanggal Cetak : "f"{datetime.now().strftime('%d %B %Y, %H:%M WIB')}")

    sheet.merge_cells("A1:E1")
    sheet.merge_cells("A2:E2")
    sheet.merge_cells("A3:E3")
    sheet.merge_cells("A4:E4")

    header_row = 6

    headers = [
        "ID",
        "Nama Nasabah",
        "Berat (Kg)",
        "Total (Rp)",
        "Tanggal"
    ]

    green = PatternFill("solid", fgColor="2E7D32")
    white_font = Font(color="FFFFFF", bold=True)

    for i, h in enumerate(headers, start=1):
        cell = sheet.cell(row=header_row, column=i)
        cell.value = h
        cell.fill = green
        cell.font = white_font
        cell.alignment = Alignment(horizontal="center")

    sheet["A1"].fill = green
    sheet["A1"].font = Font(name="Calibri", size=18, bold=True, color="FFFFFF")
    sheet["A1"].alignment = Alignment(horizontal="center")

    sheet["A2"].font = Font(name="Calibri", size=14, bold=True, color="444444")
    sheet["A2"].alignment = Alignment(horizontal="center")

    sheet["A3"].alignment = Alignment(horizontal="center")
    sheet["A3"].font = Font(size=10, italic=True, color="666666")

    query = (
        db.query(Transaction, User)
        .join(User, Transaction.user_id == User.id)
    )

    if month:
        query = query.filter(
            func.extract("month", Transaction.created_at) == month
        )
    
    if year:
        query = query.filter(
            func.extract("year", Transaction.created_at) == year
        )

    transactions = (
        query
        .order_by(Transaction.created_at.desc())
        .all()
    )

    row = 7

    for trx, user in transactions:

        sheet.cell(row=row, column=1).value = trx.id
        sheet.cell(row=row, column=2).value = excel_safe(user.name)
        sheet.cell(row=row, column=3).value = float(trx.total_weight)
        sheet.cell(row=row, column=4).value = trx.total_amount
        sheet.cell(row=row, column=5).value = trx.created_at.strftime("%d-%m-%Y")

        row += 1


    # ============================
    # Border Tabel
    # ============================

    thin = Side(
        style="thin",
        color="CCCCCC"
    )

    border = Border(
        left=thin,
        right=thin,
        top=thin,
        bottom=thin
    )

    for rows in sheet.iter_rows(
        min_row=6,
        max_row=sheet.max_row,
        min_col=1,
        max_col=5,
    ):
        for cell in rows:
            cell.border = border


    # ============================
    # Auto Width Kolom
    # ============================

    from openpyxl.utils import get_column_letter

    for col in range(1, 6): 

        column_letter = get_column_letter(col)

        max_length = 0

        for row in range(6, sheet.max_row + 1):

            value = sheet.cell(row=row, column=col).value

            if value is not None:

                max_length = max(max_length, len(str(value)))

        sheet.column_dimensions[column_letter].width = max_length + 5

    for row in range(7, sheet.max_row + 1):
        sheet[f"D{row}"].number_format = '"Rp" #,##0'


    # ============================
    # Simpan File
    # ============================

    sheet.oddFooter.center.text = "Bank Sampah Manyar 21"
    sheet.oddFooter.right.text = "Halaman &P"

    filename = "laporan_bank_sampah.xlsx"
    buffer = io.BytesIO()
    workbook.save(buffer)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/excel/user/{user_id}")
def export_excel_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _ensure_user_export_access(current_user, user_id)

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Nasabah tidak ditemukan"
        )

    total_transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .count()
    )

    total_weight = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_weight),
                0
            )
        )
        .filter(Transaction.user_id == user_id)
        .scalar()
    )

    total_balance = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_amount),
                0
            )
        )
        .filter(Transaction.user_id == user_id)
        .scalar()
    )

    workbook = Workbook()
    sheet = workbook.active
    sheet.title = "Laporan Nasabah"

    # ===================================
    # HEADER
    # ===================================

    sheet["A1"] = "BANK SAMPAH MANYAR 21"
    sheet["A2"] = "Laporan Transaksi Nasabah"
    sheet["A3"] = f"Tanggal Cetak : {datetime.now().strftime('%d-%m-%Y %H:%M WIB')}"

    sheet.merge_cells("A1:D1")
    sheet.merge_cells("A2:D2")
    sheet.merge_cells("A3:D3")
    sheet.merge_cells("A4:D4")

    green = PatternFill("solid", fgColor="2E7D32")

    white_font = Font(
        color="FFFFFF",
        bold=True
    )

    sheet["A1"].fill = green
    sheet["A1"].font = Font(
        size=18,
        bold=True,
        color="FFFFFF"
    )
    sheet["A1"].alignment = Alignment(horizontal="center")

    sheet["A2"].font = Font(size=14, bold=True)
    sheet["A2"].alignment = Alignment(horizontal="center")

    sheet["A3"].alignment = Alignment(horizontal="center")
    sheet["A4"].alignment = Alignment(horizontal="center")

    # ===================================
    # KPI
    # ===================================

    sheet["A6"] = "Nama Nasabah"
    sheet["B6"] = "="
    sheet["C6"] = excel_safe(user.name)

    sheet["A7"] = "Jumlah Transaksi"
    sheet["B7"] = "="
    sheet["C7"] = total_transactions

    sheet["A8"] = "Total Berat"
    sheet["B8"] = "="
    sheet["C8"] = f"{float(total_weight):.2f} Kg"

    sheet["A9"] = "Saldo"
    sheet["B9"] = "="
    sheet["C9"] = (total_balance)

    sheet["A1"].alignment = Alignment(
        horizontal="center",
        vertical="center"
    )

    sheet["A2"].alignment = Alignment(
        horizontal="center"
    )

    sheet["A3"].alignment = Alignment(
        horizontal="center"
    )

    for cell in ["A6", "A7", "A8", "A9"]:
        sheet[cell].fill = green
        sheet[cell].font = white_font

    # Value KPI rata kiri
    for cell in ["C6", "C7", "C8", "C9"]:
        sheet[cell].alignment = Alignment(
            horizontal="left",
            vertical="center"
        )

    #kolom "=" di tengah
    for cell in ["B6", "B7", "B8", "B9"]:
        sheet[cell].alignment = Alignment(
            horizontal="center",
            vertical="center"
        )

    # ===================================
    # HEADER TABEL
    # ===================================

    header_row = 11

    headers = [
        "ID",
        "Tanggal",
        "Berat (Kg)",
        "Saldo (Rp)"
    ]

    for i, header in enumerate(headers, start=1):
        cell = sheet.cell(row=header_row, column=i)
        cell.value = header
        cell.fill = green
        cell.font = white_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    # ===================================
    # DATA
    # ===================================

    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.created_at.desc())
        .all()
    )

    row = 12

    for trx in transactions:

        sheet.cell(row=row, column=1).value = trx.id
        sheet.cell(row=row, column=2).value = trx.created_at.strftime("%d-%m-%Y")
        sheet.cell(row=row, column=3).value = float(trx.total_weight)
        sheet.cell(row=row, column=4).value = trx.total_amount

        row += 1

    for r in range(12, sheet.max_row + 1):
        #ID
        sheet[f"A{r}"].alignment = Alignment(
            horizontal="center"
        )

        #Tanggal
        sheet[f"B{r}"].alignment = Alignment(
            horizontal="left"
        )

        #Berat
        sheet[f"C{r}"].alignment = Alignment(
            horizontal="center"
        )

        #Saldo
        sheet[f"D{r}"].alignment = Alignment(
            horizontal="right"
        )

    # ===================================
    # BORDER
    # ===================================

    thin = Side(style="thin", color="D9D9D9")

    border = Border(
        left=thin,
        right=thin,
        top=thin,
        bottom=thin
    )

    # Border Summary KPI
    for rows in sheet.iter_rows(
        min_row=6,
        max_row=9,
        min_col=1,
        max_col=3,
    ):
        for cell in rows:
            cell.border = border

    # Border Table
    for rows in sheet.iter_rows(
        min_row=11,
        max_row=sheet.max_row,
        min_col=1,
        max_col=4,
    ):
        for cell in rows:
            cell.border = border

    # ===================================
    # AUTO WIDTH
    # ===================================

    from openpyxl.utils import get_column_letter

    for col in range(1, 5):

        column_letter = get_column_letter(col)

        max_length = 0

        for cell in sheet[column_letter]:

            value = "" if cell.value is None else str(cell.value)

            if len(value) > max_length:
                max_length = len(value)

        sheet.column_dimensions[column_letter].width = max_length + 4

    sheet.column_dimensions["B"].width = 5
    # ===================================
    # FORMAT RUPIAH
    # ===================================

    for r in range(12, sheet.max_row + 1):
        sheet[f"D{r}"].number_format = '"Rp" #,##0'

    sheet["C9"].number_format = '"Rp" #,##0'

    # ===================================
    # FOOTER
    # ===================================

    sheet.oddFooter.center.text = "Bank Sampah Manyar 21"

    filename = f"laporan_nasabah_{user_id}.xlsx"
    buffer = io.BytesIO()
    workbook.save(buffer)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )

def draw_footer(canvas, doc):

    # =====================================
    # WATERMARK
    # =====================================

    canvas.saveState()

    canvas.setFillColor(
        Color(0.80, 0.80, 0.80, alpha=0.12)
    )

    canvas.setFont(
        "Helvetica-Bold",
        70
    )

    # pusat halaman A4
    canvas.translate(300, 420)

    canvas.rotate(45)

    canvas.drawCentredString(
        0,
        0,
        "BSM 21"
    )

    canvas.restoreState()


    # =====================================
    # FOOTER
    # =====================================

    canvas.saveState()

    canvas.setStrokeColor(colors.lightgrey)

    canvas.line(
        30,
        35,
        565,
        35
    )

    canvas.setFont(
        "Helvetica",
        9
    )

    canvas.setFillColor(colors.grey)

    canvas.drawString(
        30,
        20,
        "Bank Sampah Manyar 21"
    )

    canvas.drawRightString(
        565,
        20,
        f"Halaman {doc.page}"
    )

    canvas.restoreState()

@router.get("/pdf")
def export_pdf(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    filename = "laporan_bank_sampah.pdf"
    buffer = io.BytesIO()
    pdf = SimpleDocTemplate(
        buffer,
        rightMargin=30,
        leftMargin=30,
        topMargin=30,
        bottomMargin=30,
    )

    total_users = db.query(User).count()
    total_transactions = db.query(Transaction).count()
    total_weight = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_weight),
                0
            )
        ).scalar()
    )

    total_balance = (
        db.query(
            func.coalesce(
                func.sum(Transaction.total_amount),
                0
            )
        ).scalar()
    )

    total_profit = float(total_balance) * 0.2

    styles = getSampleStyleSheet()

    title_style = styles["Heading1"]
    title_style.alignment = TA_CENTER
    title_style.spaceAfter = 8
    subtitle_style = styles["Heading2"]
    subtitle_style.alignment = TA_CENTER
    subtitle_style.spaceAfter =12
    normal_style = styles["BodyText"]

    table_data = [[
        "ID",
        "Nama Nasabah",
        "Berat (Kg)",
        "Total (Rp)",
        "Tanggal"
    ]]

    query = (
        db.query(Transaction, User)
        .join(User, Transaction.user_id == User.id)
    )

    if month:
        query = query.filter(
            func.extract("month", Transaction.created_at) == month
        )

    if year:
        query = query.filter(
            func.extract("year", Transaction.created_at) == year
        )
    
    transactions = (
        query
        .order_by(Transaction.created_at.desc())
        .all()
    )

    for trx, user in transactions:

        table_data.append([
            trx.id,
            user.name,
            f"{float(trx.total_weight):.2f} Kg",
            f"Rp {int(trx.total_amount):,}".replace(",", "."),
            trx.created_at.strftime("%d-%m-%Y")
        ])

    elements = []

    logo = Image(str(LOGO_PATH))
    logo.drawHeight = 2.5 * cm
    logo.drawWidth = 2.5 * cm

    logo.hAlign = "CENTER"

    elements.append(logo)

    elements.append(
        Spacer(1, 0.3 * cm)
    )

    title_style.fontSize = 22
    title_style.textColor = colors.HexColor("#1B5E20")

    subtitle_style.fontSize = 13
    subtitle_style.textColor = colors.HexColor("#555555")

    elements.append(
        Paragraph(
            "<b>BANK SAMPAH MANYAR 21</b>",
            title_style
        )
    )

    elements.append(
        Paragraph(
            "Laporan Transaksi Bank Sampah",
            subtitle_style
        )
    )

    periode = "Semua Periode"

    if month and year:
        periode = f"Periode : {month:02d}/{year}"
    elif year:
        periode = f"Tahun : {year}"

    elements.append(
        Paragraph(
            periode,
            normal_style
        )
    )

    elements.append(
        Paragraph(
            f"Tanggal Cetak : {datetime.now().strftime('%d-%m-%Y %H:%M')}",
            normal_style
        )
    )

    elements.append(
        Spacer(1,0.6*cm)
    )

    elements.append(
        Spacer(1,0.5*cm)
    )

    summary_data = [
        ["Total Nasabah", total_users],

        ["Total Transaksi", total_transactions],

        ["Total Sampah", f"{float(total_weight):.2f} Kg"],

        ["Total Saldo", f"Rp {int(total_balance):,}".replace(",", ".")],

        ["Profit BSM21", f"Rp {int(total_profit):,}".replace(",", ".")],  
    ]

    summary_table = Table(
    summary_data,
    colWidths=[7*cm,8*cm]
    )

    summary_table.setStyle(

        TableStyle([

            ("BACKGROUND",(0,0),(0,-1),colors.HexColor("#E8F5E9")),

            ("BACKGROUND",(1,0),(1,-1),colors.white),

            ("GRID",(0,0),(-1,-1),0.3,colors.HexColor("#C8E6C9")),

            ("FONTNAME",(0,0),(-1,-1),"Helvetica"),

            ("FONTNAME",(0,0),(0,-1),"Helvetica-Bold"),

            ("BOTTOMPADDING",(0,0),(-1,-1),8),

            ("TOPPADDING",(0,0),(-1,-1),8),

            ("TEXTCOLOR",(0,0),(0,-1),colors.HexColor("#1B5E20")),

        ])

    )

    elements.append(summary_table)

    elements.append(
        Spacer(1,1*cm)
    )

    table = Table(
        table_data,
        colWidths=[
            1.5*cm,
            5*cm,
            3*cm,
            4*cm,
            3*cm,
        ]
    )

    table.setStyle(

        TableStyle([

            ("BACKGROUND",(0,0),(-1,0),colors.HexColor("#2E7D32")),

            ("TEXTCOLOR",(0,0),(-1,0),colors.white),

            ("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),

            ("FONTSIZE",(0,0),(-1,0),10),

            ("BOTTOMPADDING",(0,0),(-1,0),10),

            ("GRID",(0,0),(-1,-1),0.25,colors.HexColor("#DDDDDD")),

            ("ROWBACKGROUNDS",(0,1),(-1,-1),[
                colors.white,
                colors.HexColor("#F7F7F7")
            ]),

            ("ALIGN",(0,0),(-1,-1),"CENTER"),

            ("VALIGN",(0,0),(-1,-1),"MIDDLE"),

            ("FONTSIZE",(0,1),(-1,-1),9),

        ])

    )

    detail_style = ParagraphStyle(
        "Detail",
        parent=styles["Heading2"],
        alignment=TA_CENTER,
        fontName="Helvetica-Bold",
        fontSize=13,
        textColor=colors.HexColor("#555555"),
    )

    elements.append(
        Paragraph(
            "Detail Transaksi",
            detail_style
        )
    )

    elements.append(
        Spacer(1,0.3*cm)
    )

    elements.append(table)

    pdf.build(
        elements,
        onFirstPage=draw_footer,
        onLaterPages=draw_footer,
    )
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/pdf/user/{user_id}")
def export_pdf_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _ensure_user_export_access(current_user, user_id)

    filename = "laporan_bank_sampah.pdf"
    buffer = io.BytesIO()
    pdf = SimpleDocTemplate(
        buffer,
        rightMargin=30,
        leftMargin=30,
        topMargin=30,
        bottomMargin=30,
    )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Nasabah tidak ditemukan"
        )

    total_transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .count()
    )

    total_weight = (
        db.query(
            func.coalesce(func.sum(Transaction.total_weight),0)
        )
        .filter(Transaction.user_id == user_id)
        .scalar()
    )

    total_balance = (
        db.query(
            func.coalesce(func.sum(Transaction.total_amount),0)
        )
        .filter(Transaction.user_id == user_id)
        .scalar()
    )

    styles = getSampleStyleSheet()

    title_style = styles["Heading1"]
    title_style.alignment = TA_CENTER
    title_style.spaceAfter = 8
    subtitle_style = styles["Heading2"]
    subtitle_style.alignment = TA_CENTER
    subtitle_style.spaceAfter =12
    normal_style = styles["BodyText"]

    table_data = [[
        "ID",
        "Tanggal",
        "Berat (Kg)",
        "Saldo (Rp)",
        "Jenis sampah"
    ]]
    
    transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.created_at.desc())
        .all()
    )

    for trx in transactions:

        items = (
            db.query(TransactionItem)
            .filter(TransactionItem.transaction_id == trx.id)
        )

        waste_names = []

        for item in items:
            waste = (
                db.query(WasteType)
                .filter(WasteType.id == item.waste_type_id)
                .first()
            )

            if waste:
                waste_names.append(waste.name)

        table_data.append([
            trx.id,
            trx.created_at.strftime("%d-%m-%Y"),
            f"{float(trx.total_weight):.2f} Kg",
            f"Rp {int(trx.total_amount):,}".replace(",", "."),
            "\n".join(waste_names) if waste_names else "-"
        ])

    elements = []

    logo = Image(str(LOGO_PATH))
    logo.drawHeight = 2.5 * cm
    logo.drawWidth = 2.5 * cm

    logo.hAlign = "CENTER"

    elements.append(logo)

    elements.append(
        Spacer(1, 0.3 * cm)
    )

    title_style.fontSize = 22
    title_style.textColor = colors.HexColor("#1B5E20")

    subtitle_style.fontSize = 13
    subtitle_style.textColor = colors.HexColor("#555555")

    elements.append(
        Paragraph(
            "<b>BANK SAMPAH MANYAR 21</b>",
            title_style
        )
    )

    elements.append(
        Paragraph(
            "Laporan Transaksi Nasabah",
            subtitle_style
        )
    )

    periode = "Semua Periode"

    if transactions:
        latest = transactions[0].created_at
        periode = latest.strftime("Periode : %m/%Y")
    else:
        periode = "Periode : -"

    elements.append(
        Paragraph(
            periode,
            normal_style
        )
    )

    elements.append(
        Paragraph(
            f"Tanggal Cetak : {datetime.now().strftime('%d-%m-%Y %H:%M')}",
            normal_style
        )
    )

    elements.append(
        Spacer(1,0.6*cm)
    )

    elements.append(
        Spacer(1,0.5*cm)
    )

    summary_data = [
        ["Nama Nasabah", user.name],

        ["Jumlah Transaksi", total_transactions],

        ["Total Berat", f"{float(total_weight):.2f} Kg"],

        ["Saldo", f"Rp {int(total_balance):,}".replace(",", ".")]
    ]

    summary_table = Table(
    summary_data,
    colWidths=[7*cm,8*cm]
    )

    summary_table.setStyle(

        TableStyle([

            ("BACKGROUND",(0,0),(0,-1),colors.HexColor("#E8F5E9")),

            ("BACKGROUND",(1,0),(1,-1),colors.white),

            ("GRID",(0,0),(-1,-1),0.3,colors.HexColor("#C8E6C9")),

            ("FONTNAME",(0,0),(-1,-1),"Helvetica"),

            ("FONTNAME",(0,0),(0,-1),"Helvetica-Bold"),

            ("BOTTOMPADDING",(0,0),(-1,-1),8),

            ("TOPPADDING",(0,0),(-1,-1),8),

            ("TEXTCOLOR",(0,0),(0,-1),colors.HexColor("#1B5E20")),

        ])

    )

    elements.append(summary_table)

    elements.append(
        Spacer(1,1*cm)
    )

    table = Table(
        table_data,
        colWidths=[
            2*cm,
            4*cm,
            3*cm,
            4*cm,
            6*cm,
        ]
    )

    table.setStyle(

        TableStyle([

            ("BACKGROUND",(0,0),(-1,0),colors.HexColor("#2E7D32")),

            ("TEXTCOLOR",(0,0),(-1,0),colors.white),

            ("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),

            ("FONTSIZE",(0,0),(-1,0),10),

            ("BOTTOMPADDING",(0,0),(-1,0),10),

            ("GRID",(0,0),(-1,-1),0.25,colors.HexColor("#DDDDDD")),

            ("ROWBACKGROUNDS",(0,1),(-1,-1),[
                colors.white,
                colors.HexColor("#F7F7F7")
            ]),

            ("ALIGN",(0,0),(-1,-1),"CENTER"),

            ("VALIGN",(0,0),(-1,-1),"MIDDLE"),

            ("FONTSIZE",(0,1),(-1,-1),9),

        ])

    )

    detail_style = ParagraphStyle(
        "Detail",
        parent=styles["Heading2"],
        alignment=TA_CENTER,
        fontName="Helvetica-Bold",
        fontSize=13,
        textColor=colors.HexColor("#555555"),
    )

    elements.append(
        Paragraph(
            "Detail Transaksi",
            detail_style
        )
    )

    elements.append(
        Spacer(1,0.3*cm)
    )

    elements.append(table)

    pdf.build(
        elements,
        onFirstPage=draw_footer,
        onLaterPages=draw_footer,
    )
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )