// Investor 360 · sample data, copied exactly from the Nirikshan prototype (canvas "Nirikshan · Investor 360", 16 Dec 2026).
// Replace each export with the matching API response. Field names are the contract the components expect.

// Header: identity, entities, risk rating (popover rows)
export const investor = {
  "name": "R***** K**** M******* M*********** H********** J*******",
  "displayName": "R***** K. M*******",
  "initials": "RM",
  "type": "Individual",
  "pan": "ABCP*****R",
  "customerId": "IPRU-****2913",
  "investorSince": "Mar 2016",
  "entities": [
    "AMC",
    "GIFT City"
  ],
  "risk": {
    "level": "High",
    "score": 3.2,
    "max": 4,
    "changeText": "▲ 0.7 since last review (Aug 2024)",
    "factors": [
      {
        "factor": "PEP status",
        "weight": "Weight 25%",
        "contribution": "+0.9"
      },
      {
        "factor": "Country exposure",
        "weight": "Weight 15%",
        "contribution": "+0.5"
      },
      {
        "factor": "Transaction velocity",
        "weight": "Weight 20%",
        "contribution": "+0.7"
      },
      {
        "factor": "Public domain",
        "weight": "Weight 15%",
        "contribution": "+0.5"
      },
      {
        "factor": "Connected high-risk entities",
        "weight": "Weight 15%",
        "contribution": "+0.4"
      },
      {
        "factor": "Product risk (AIF/PMS)",
        "weight": "Weight 10%",
        "contribution": "+0.2"
      }
    ]
  },
  "breadcrumb": {
    "fromCase": "Transaction Alert / Case Processing / ",
    "fromSearch": "Home / ",
    "fromNameScreening": "Name Screening / "
  },
  "backTitle": {
    "fromCase": "Back to Case Processing (CSE-2024-9201)",
    "fromSearch": "Back to Home"
  },
  "longNameDemo": {
    "name": "A*-M******* G***** T****** and I********* H******* Private Limited – M***** R************* O*****",
    "type": "Non-individual",
    "pan": "AAKC*****M",
    "customerId": "IPRU-****7740",
    "entities": [
      "AMC",
      "GIFT City",
      "Dubai"
    ]
  }
};

// KPI cards at the top of the page
export const kpis = [
  {
    "value": "₹1.12 Cr",
    "label": "Total Investment",
    "hint": "From inception · MF, SIF, AIF",
    "color": "#0a192f"
  },
  {
    "value": "₹89.4 L",
    "label": "Current Portfolio",
    "hint": "Current holding value",
    "color": "#dc6009"
  },
  {
    "value": "₹27.6 L",
    "label": "Total Redemptions",
    "hint": "From total investment",
    "color": "#dc6009"
  },
  {
    "value": "+ ₹5.3 L",
    "label": "Absolute Return",
    "hint": "+4.7% since inception",
    "color": "#1e7a4c"
  }
];

// Investment by sub-operation. Amounts in ₹ lakh. A sub-op with invested 0 renders as an empty tile.
export const subOperations = [
  {
    "code": "MF",
    "name": "Mutual Fund",
    "invested": 74.2,
    "current": 61.4,
    "redeemed": 20.5,
    "meta": "4 folios · 6 schemes",
    "color": "#073b78",
    "tint": "#f5f6fa",
    "iconPath": "M15 4H9V11H15V4ZM20 4H17V11H20V4ZM14.375 13H8V19H13.55C13.9 19 14.2375 18.9417 14.5625 18.825C14.8875 18.7083 15.1833 18.5333 15.45 18.3L19.6 14.875C19.4667 14.7417 19.3167 14.6417 19.15 14.575C18.9833 14.5083 18.8083 14.4583 18.625 14.425C18.3417 14.375 18.0667 14.3833 17.8 14.45C17.5333 14.5167 17.2833 14.6417 17.05 14.825L14.9 16.55C14.7167 16.6833 14.5208 16.7917 14.3125 16.875C14.1042 16.9583 13.8833 17 13.65 17H11C10.7167 17 10.4792 16.9042 10.2875 16.7125C10.0958 16.5208 10 16.2833 10 16C10 15.7167 10.0958 15.4792 10.2875 15.2875C10.4792 15.0958 10.7167 15 11 15H13.65L14.75 14.1C14.8333 14.05 14.8958 13.9833 14.9375 13.9C14.9792 13.8167 15 13.725 15 13.625C15 13.4583 14.9375 13.3125 14.8125 13.1875C14.6875 13.0625 14.5417 13 14.375 13ZM6 13H4V20H6V13ZM7 13V4C7 3.45 7.19583 2.97917 7.5875 2.5875C7.97917 2.19583 8.45 2 9 2H20C20.55 2 21.0208 2.19583 21.4125 2.5875C21.8042 2.97917 22 3.45 22 4V11C22 11.55 21.8042 12.0208 21.4125 12.4125C21.0208 12.8042 20.55 13 20 13H7ZM6 22H4C3.45 22 2.97917 21.8042 2.5875 21.4125C2.19583 21.0208 2 20.55 2 20V13C2 12.45 2.19583 11.9792 2.5875 11.5875C2.97917 11.1958 3.45 11 4 11H14.375C15.7917 11 17.1583 11.2417 18.475 11.725C19.7917 12.2083 20.85 13.025 21.65 14.175C21.8333 14.4583 21.9 14.7708 21.85 15.1125C21.8 15.4542 21.6417 15.7417 21.375 15.975L16.75 19.85C16.3 20.2333 15.8 20.5208 15.25 20.7125C14.7 20.9042 14.1333 21 13.55 21H7.725C7.54167 21.3 7.3 21.5417 7 21.725C6.7 21.9083 6.36667 22 6 22Z"
  },
  {
    "code": "SIF",
    "name": "Specialised Investment Fund",
    "invested": 12.5,
    "current": 10.8,
    "redeemed": 2.1,
    "meta": "1 folio · 1 scheme",
    "color": "#97291e",
    "tint": "#fff2f2",
    "iconPath": "M11.175 19.6875C10.9083 19.5625 10.675 19.3833 10.475 19.15L2.825 10C2.675 9.81667 2.5625 9.61667 2.4875 9.4C2.4125 9.18333 2.375 8.95833 2.375 8.725C2.375 8.575 2.3875 8.42083 2.4125 8.2625C2.4375 8.10417 2.49167 7.95833 2.575 7.825L4.45 4.1C4.63333 3.76667 4.87917 3.5 5.1875 3.3C5.49583 3.1 5.84167 3 6.225 3H17.775C18.1583 3 18.5042 3.1 18.8125 3.3C19.1208 3.5 19.3667 3.76667 19.55 4.1L21.425 7.825C21.5083 7.95833 21.5625 8.10417 21.5875 8.2625C21.6125 8.42083 21.625 8.575 21.625 8.725C21.625 8.95833 21.5875 9.18333 21.5125 9.4C21.4375 9.61667 21.325 9.81667 21.175 10L13.525 19.15C13.325 19.3833 13.0917 19.5625 12.825 19.6875C12.5583 19.8125 12.2833 19.875 12 19.875C11.7167 19.875 11.4417 19.8125 11.175 19.6875ZM9.625 8H14.375L12.875 5H11.125L9.625 8ZM11 16.675V10H5.45L11 16.675ZM13 16.675L18.55 10H13V16.675ZM16.6 8H19.25L17.75 5H15.1L16.6 8ZM4.75 8H7.4L8.9 5H6.25L4.75 8Z"
  },
  {
    "code": "AIF",
    "name": "Alternative Investment Fund",
    "invested": 25,
    "current": 17.2,
    "redeemed": 5,
    "meta": "1 folio · 2 schemes",
    "color": "#ae7c00",
    "tint": "#fff9e6",
    "iconPath": "M15 19V18H13C12.45 18 11.9792 17.8042 11.5875 17.4125C11.1958 17.0208 11 16.55 11 16V8H9V9C9 9.55 8.80417 10.0208 8.4125 10.4125C8.02083 10.8042 7.55 11 7 11H4C3.45 11 2.97917 10.8042 2.5875 10.4125C2.19583 10.0208 2 9.55 2 9V5C2 4.45 2.19583 3.97917 2.5875 3.5875C2.97917 3.19583 3.45 3 4 3H7C7.55 3 8.02083 3.19583 8.4125 3.5875C8.80417 3.97917 9 4.45 9 5V6H15V5C15 4.45 15.1958 3.97917 15.5875 3.5875C15.9792 3.19583 16.45 3 17 3H20C20.55 3 21.0208 3.19583 21.4125 3.5875C21.8042 3.97917 22 4.45 22 5V9C22 9.55 21.8042 10.0208 21.4125 10.4125C21.0208 10.8042 20.55 11 20 11H17C16.45 11 15.9792 10.8042 15.5875 10.4125C15.1958 10.0208 15 9.55 15 9V8H13V16H15V15C15 14.45 15.1958 13.9792 15.5875 13.5875C15.9792 13.1958 16.45 13 17 13H20C20.55 13 21.0208 13.1958 21.4125 13.5875C21.8042 13.9792 22 14.45 22 15V19C22 19.55 21.8042 20.0208 21.4125 20.4125C21.0208 20.8042 20.55 21 20 21H17C16.45 21 15.9792 20.8042 15.5875 20.4125C15.1958 20.0208 15 19.55 15 19ZM17 9H20V5H17V9ZM17 19H20V15H17V19ZM4 9H7V5H4V9Z"
  },
  {
    "code": "PMS",
    "name": "Portfolio Management Services",
    "invested": 0,
    "current": 0,
    "redeemed": 0,
    "meta": "No folio",
    "color": "#1e7a4c",
    "tint": "#f0fdf4",
    "iconPath": "M4 17V19H20V17H4ZM7 6V4C7 3.45 7.19583 2.97917 7.5875 2.5875C7.97917 2.19583 8.45 2 9 2H15C15.55 2 16.0208 2.19583 16.4125 2.5875C16.8042 2.97917 17 3.45 17 4V6H20C20.55 6 21.0208 6.19583 21.4125 6.5875C21.8042 6.97917 22 7.45 22 8V19C22 19.55 21.8042 20.0208 21.4125 20.4125C21.0208 20.8042 20.55 21 20 21H4C3.45 21 2.97917 20.8042 2.5875 20.4125C2.19583 20.0208 2 19.55 2 19V8C2 7.45 2.19583 6.97917 2.5875 6.5875C2.97917 6.19583 3.45 6 4 6H7ZM4 14H20V8H17V9C17 9.28333 16.9042 9.52083 16.7125 9.7125C16.5208 9.90417 16.2833 10 16 10C15.7167 10 15.4792 9.90417 15.2875 9.7125C15.0958 9.52083 15 9.28333 15 9V8H9V9C9 9.28333 8.90417 9.52083 8.7125 9.7125C8.52083 9.90417 8.28333 10 8 10C7.71667 10 7.47917 9.90417 7.2875 9.7125C7.09583 9.52083 7 9.28333 7 9V8H4V14ZM9 6H15V4H9V6Z"
  }
];

// Investment vs Redemption chart. Monthly totals in ₹ lakh. demoTypeWeights spread each month across transaction types and sub-ops exactly as the prototype does; drop them when the API returns real per-type, per-sub-op amounts.
export const chart = {
  "year": 2025,
  "months": [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ],
  "investmentByMonth": [
    12.8,
    7.4,
    15.2,
    8.6,
    0,
    0,
    7.6,
    10.4,
    13.6,
    8.4,
    5.6,
    12.4
  ],
  "redemptionByMonth": [
    2.1,
    1.8,
    2.4,
    1.6,
    0,
    0,
    2,
    3.1,
    9.6,
    2.9,
    3.8,
    2.8
  ],
  "transactionTypes": {
    "investment": [
      {
        "key": "fp",
        "code": "FP",
        "label": "Fresh Purchase"
      },
      {
        "key": "ap",
        "code": "AP",
        "label": "Additional Purchase"
      },
      {
        "key": "fps",
        "code": "FPS",
        "label": "Fresh Purchase Systematic"
      },
      {
        "key": "aps",
        "code": "APS",
        "label": "Additional Purchase Systematic"
      },
      {
        "key": "nfofp",
        "code": "NFOFP",
        "label": "NFO Fresh Purchase"
      },
      {
        "key": "nfoap",
        "code": "NFOAP",
        "label": "NFO Additional Purchase"
      },
      {
        "key": "nfofs",
        "code": "NFOFS",
        "label": "NFO Fresh Purchase Systematic"
      },
      {
        "key": "nfoas",
        "code": "NFOAS",
        "label": "NFO Additional Purchase Systematic"
      },
      {
        "key": "si",
        "code": "SI",
        "label": "Switch In"
      },
      {
        "key": "nfosi",
        "code": "NFOSI",
        "label": "NFO Switch In"
      },
      {
        "key": "tin",
        "code": "TIN",
        "label": "Transfer In – New Investor"
      },
      {
        "key": "tia",
        "code": "TIA",
        "label": "Transfer In – Existing Investor"
      },
      {
        "key": "dr",
        "code": "DR",
        "label": "Dividend Reinvestment"
      },
      {
        "key": "bonus",
        "code": "BONUS",
        "label": "Bonus"
      }
    ],
    "redemption": [
      {
        "key": "r",
        "code": "R",
        "label": "Redemption"
      },
      {
        "key": "pr",
        "code": "PR",
        "label": "Partial Redemption"
      },
      {
        "key": "fr",
        "code": "FR",
        "label": "Full Redemption"
      },
      {
        "key": "so",
        "code": "SO",
        "label": "Switch Out"
      },
      {
        "key": "pso",
        "code": "PSO",
        "label": "Partial Switch Out"
      },
      {
        "key": "fso",
        "code": "FSO",
        "label": "Full Switch Out"
      },
      {
        "key": "fsob",
        "code": "FSO",
        "label": "Full Switch Out – Broker"
      },
      {
        "key": "to",
        "code": "TO",
        "label": "Transfer Out"
      },
      {
        "key": "dp",
        "code": "DP",
        "label": "Dividend Payout"
      }
    ]
  },
  "notPlottedNote": "Not plotted: TOCOB, TICOB (change of broker, non-financial).",
  "demoTypeWeights": {
    "investment": [
      0.14,
      0.1,
      0.08,
      0.22,
      0.04,
      0.02,
      0.02,
      0.02,
      0.1,
      0.02,
      0.03,
      0.03,
      0.06,
      0.02
    ],
    "redemption": [
      0.15,
      0.3,
      0.08,
      0.18,
      0.08,
      0.05,
      0.02,
      0.04,
      0.1
    ]
  },
  "yAxisMax": 16
};

// Folio master: AMC and creation date
export const folios = [
  {
    "folio": "******7890",
    "amc": "HDFC Mutual Fund",
    "created": "14 Mar 2016"
  },
  {
    "folio": "******5790",
    "amc": "SBI Mutual Fund",
    "created": "20 Jul 2017"
  },
  {
    "folio": "******7893",
    "amc": "HDFC Mutual Fund",
    "created": "02 Jun 2018"
  },
  {
    "folio": "******2650",
    "amc": "Axis Mutual Fund",
    "created": "11 Nov 2019"
  },
  {
    "folio": "******3211",
    "amc": "ICICI Prudential Mutual Fund",
    "created": "03 Feb 2020"
  },
  {
    "folio": "******1112",
    "amc": "Mirae Asset Mutual Fund",
    "created": "18 Nov 2024"
  },
  {
    "folio": "******2233",
    "amc": "ICICI Prudential SIF",
    "created": "10 Apr 2024"
  },
  {
    "folio": "AIF3000217",
    "amc": "ICICI Prudential AIF",
    "created": "04 Nov 2022"
  }
];

// Transaction ledger. amount in ₹ (negative = outflow). nav = price per unit. date = ISO.
export const transactions = [
  {
    "id": "TXN-2019-0115",
    "date": "2019-01-15",
    "type": "FPS · Fresh Purchase Systematic",
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "SIP",
    "bank": "HDFC ••••4521",
    "broker": "HDFC Securities",
    "nav": 1520.4,
    "amount": 25000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2019-0215",
    "date": "2019-02-15",
    "type": "APS · Additional Purchase Systematic",
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "SIP",
    "bank": "HDFC ••••4521",
    "broker": "HDFC Securities",
    "nav": 1545.2,
    "amount": 25000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2019-1111",
    "date": "2019-11-11",
    "type": "FP · Fresh Purchase",
    "folio": "******2650",
    "scheme": "Axis Long Term Equity Fund",
    "plan": "Lump sum",
    "bank": "ICICI ••••7712",
    "broker": "Axis MF (Direct)",
    "nav": 48.2,
    "amount": 2500000,
    "mode": "NEFT",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2020-0203",
    "date": "2020-02-03",
    "type": "FPS · Fresh Purchase Systematic",
    "folio": "******3211",
    "scheme": "ICICI Pru Balanced Advantage",
    "plan": "SIP",
    "bank": "IDFC ••••1234",
    "broker": "ICICI Securities",
    "nav": 38.5,
    "amount": 75000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2020-0810",
    "date": "2020-08-10",
    "type": "FP · Fresh Purchase",
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "Lump sum",
    "bank": "ICICI ••••7712",
    "broker": "Direct",
    "nav": 1380.65,
    "amount": 300000,
    "mode": "NEFT",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2021-0108",
    "date": "2021-01-08",
    "type": "FPS · Fresh Purchase Systematic",
    "folio": "******5790",
    "scheme": "SBI Blue Chip Fund",
    "plan": "SIP",
    "bank": "SBI ••••9087",
    "broker": "SBI Cap",
    "nav": 52.1,
    "amount": 50000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2021-0322",
    "date": "2021-03-22",
    "type": "APS · Additional Purchase Systematic",
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "SIP",
    "bank": "HDFC ••••4521",
    "broker": "HDFC Securities",
    "nav": 1612.3,
    "amount": 25000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2022-0405",
    "date": "2022-04-05",
    "type": "SI · Switch In",
    "folio": "******7893",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "STP",
    "bank": "HDFC ••••4521",
    "broker": "Direct",
    "nav": 1702.1,
    "amount": 150000,
    "mode": "Switch",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2023-0315",
    "date": "2023-03-15",
    "type": "AP · Additional Purchase",
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "Direct",
    "nav": 1450,
    "amount": 200000,
    "mode": "NEFT",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-0630",
    "date": "2024-06-30",
    "type": "DR · Dividend Reinvestment",
    "folio": "******3211",
    "scheme": "ICICI Pru Balanced Advantage",
    "plan": "SIP",
    "bank": "—",
    "broker": "ICICI Securities",
    "nav": 62.4,
    "amount": 12400,
    "mode": "Reinvest",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-8390",
    "date": "2024-11-18",
    "type": "FP · Fresh Purchase",
    "folio": "******1112",
    "scheme": "Mirae Asset Large Cap Fund",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "Groww",
    "nav": 104.3,
    "amount": 3200000,
    "mode": "RTGS",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-8501",
    "date": "2024-11-24",
    "type": "SO · Switch Out",
    "folio": "******3211",
    "scheme": "ICICI Pru Balanced Advantage",
    "plan": "SIP",
    "bank": "—",
    "broker": "ICICI Securities",
    "nav": 66.1,
    "amount": -50000,
    "mode": "Switch",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-8612",
    "date": "2024-12-01",
    "type": "PR · Partial Redemption",
    "folio": "******2650",
    "scheme": "Axis Long Term Equity Fund",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "Axis MF (Direct)",
    "nav": 92.6,
    "amount": -1800000,
    "mode": "NEFT",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-8743",
    "date": "2024-12-08",
    "type": "APS · Additional Purchase Systematic",
    "folio": "******5790",
    "scheme": "SBI Blue Chip Fund",
    "plan": "SIP",
    "bank": "SBI ••••9087",
    "broker": "SBI Cap",
    "nav": 88.2,
    "amount": 50000,
    "mode": "Auto debit",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-8821",
    "date": "2024-12-12",
    "type": "FP · Fresh Purchase",
    "folio": "******7890",
    "scheme": "HDFC Mid-Cap Opportunities",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "HDFC Securities",
    "nav": 172.4,
    "amount": 2500000,
    "mode": "NEFT",
    "subOperation": "MF"
  },
  {
    "id": "TXN-2024-6120",
    "date": "2024-04-10",
    "type": "FP · Fresh Purchase",
    "folio": "******2233",
    "scheme": "ICICI Pru Magnum SIF – Equity Long-Short",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "ICICI Securities",
    "nav": 10,
    "amount": 1250000,
    "mode": "NEFT",
    "subOperation": "SIF"
  },
  {
    "id": "TXN-2024-7705",
    "date": "2024-09-18",
    "type": "PR · Partial Redemption",
    "folio": "******2233",
    "scheme": "ICICI Pru Magnum SIF – Equity Long-Short",
    "plan": "Lump sum",
    "bank": "HDFC ••••4521",
    "broker": "ICICI Securities",
    "nav": 11.4,
    "amount": -210000,
    "mode": "NEFT",
    "subOperation": "SIF"
  },
  {
    "id": "TXN-2022-1104",
    "date": "2022-11-04",
    "type": "FP · Fresh Purchase",
    "folio": "AIF3000217",
    "scheme": "ICICI Pru Long-Short Fund (Cat III AIF)",
    "plan": "Commitment",
    "bank": "ICICI ••••7712",
    "broker": "Direct",
    "nav": 100,
    "amount": 1500000,
    "mode": "RTGS",
    "subOperation": "AIF"
  },
  {
    "id": "TXN-2023-0301",
    "date": "2023-03-01",
    "type": "FP · Fresh Purchase",
    "folio": "AIF3000217",
    "scheme": "ICICI Pru Private Credit Fund (Cat II AIF)",
    "plan": "Commitment",
    "bank": "ICICI ••••7712",
    "broker": "Direct",
    "nav": 100,
    "amount": 1000000,
    "mode": "RTGS",
    "subOperation": "AIF"
  },
  {
    "id": "TXN-2023-1103",
    "date": "2023-11-03",
    "type": "PR · Partial Redemption",
    "folio": "AIF3000217",
    "scheme": "ICICI Pru Long-Short Fund (Cat III AIF)",
    "plan": "Commitment",
    "bank": "ICICI ••••7712",
    "broker": "Direct",
    "nav": 104.2,
    "amount": -500000,
    "mode": "NEFT",
    "subOperation": "AIF"
  }
];

// Current value per folio + scheme + plan line (₹), from the holdings feed
export const currentValues = [
  {
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "SIP",
    "current": 98400
  },
  {
    "folio": "******7890",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "Lump sum",
    "current": 612000
  },
  {
    "folio": "******7890",
    "scheme": "HDFC Mid-Cap Opportunities",
    "plan": "Lump sum",
    "current": 2562000
  },
  {
    "folio": "******7893",
    "scheme": "HDFC Flexi Cap Fund",
    "plan": "STP",
    "current": 171300
  },
  {
    "folio": "******5790",
    "scheme": "SBI Blue Chip Fund",
    "plan": "SIP",
    "current": 112600
  },
  {
    "folio": "******2650",
    "scheme": "Axis Long Term Equity Fund",
    "plan": "Lump sum",
    "current": 2918000
  },
  {
    "folio": "******3211",
    "scheme": "ICICI Pru Balanced Advantage",
    "plan": "SIP",
    "current": 58200
  },
  {
    "folio": "******1112",
    "scheme": "Mirae Asset Large Cap Fund",
    "plan": "Lump sum",
    "current": 3310000
  },
  {
    "folio": "******2233",
    "scheme": "ICICI Pru Magnum SIF – Equity Long-Short",
    "plan": "Lump sum",
    "current": 1080000
  },
  {
    "folio": "AIF3000217",
    "scheme": "ICICI Pru Long-Short Fund (Cat III AIF)",
    "plan": "Commitment",
    "current": 1020000
  },
  {
    "folio": "AIF3000217",
    "scheme": "ICICI Pru Private Credit Fund (Cat II AIF)",
    "plan": "Commitment",
    "current": 700000
  }
];

// Plan tag colours
export const planColors = {
  "SIP": {
    "bg": "#eef1fc",
    "fg": "#4f6dd0"
  },
  "Lump sum": {
    "bg": "#fff8f6",
    "fg": "#b4500a"
  },
  "STP": {
    "bg": "#f0fdf4",
    "fg": "#1e7a4c"
  },
  "SWP": {
    "bg": "#f5f5f5",
    "fg": "#0a192f"
  }
};

// Investor profile & risk section
export const profile = {
  "personal": [
    {
      "label": "Full Name",
      "value": "R***** K**** M*******"
    },
    {
      "label": "Investor Type",
      "value": "Individual · Resident"
    },
    {
      "label": "Date of Birth",
      "value": "** *** **** (** yrs)"
    },
    {
      "label": "Nationality",
      "value": "Indian"
    },
    {
      "label": "Occupation",
      "value": "Business Owner"
    },
    {
      "label": "Affiliation",
      "value": "Director of 4 companies"
    },
    {
      "label": "Annual Income",
      "value": "₹2.4 Cr – ₹5 Cr"
    },
    {
      "label": "Address",
      "value": "********"
    },
    {
      "label": "Investor source",
      "value": "Distributor · HDFC Securities"
    },
    {
      "label": "First folio created",
      "value": "14 Mar 2016"
    },
    {
      "label": "First transaction",
      "value": "22 Mar 2016"
    }
  ],
  "nominee": [
    {
      "label": "Nominee",
      "value": "P****** M*******",
      "action": "View"
    },
    {
      "label": "UBO Available",
      "value": "Yes",
      "action": "View"
    },
    {
      "label": "Guardian Details",
      "value": "NA",
      "action": ""
    },
    {
      "label": "POA Details",
      "value": "Yes",
      "action": "View"
    }
  ],
  "contact": [
    {
      "label": "Email",
      "value": "r***@r***.com",
      "more": "+4 More"
    },
    {
      "label": "Alternate Email",
      "value": "r***@g***.com",
      "more": ""
    },
    {
      "label": "Mobile",
      "value": "+91 ******2345",
      "more": "+6 More"
    },
    {
      "label": "Alternate No",
      "value": "+91 ******3210",
      "more": ""
    }
  ],
  "banks": [
    {
      "bank": "HDFC Bank",
      "account": "********4521 · Primary"
    },
    {
      "bank": "ICICI Bank",
      "account": "********7712"
    },
    {
      "bank": "IDFC Bank",
      "account": "********1234"
    },
    {
      "bank": "SBI Bank",
      "account": "********9087"
    }
  ],
  "nonFinancialChanges": [
    {
      "field": "Address",
      "date": "02 Nov 2024",
      "oldValue": "********",
      "newValue": "********"
    },
    {
      "field": "Bank account",
      "date": "14 Oct 2024",
      "oldValue": "—",
      "newValue": "SBI ••••9087 added"
    },
    {
      "field": "Mobile",
      "date": "20 Aug 2024",
      "oldValue": "+91 *****••118",
      "newValue": "+91 *****••345"
    }
  ],
  "documents": [
    {
      "name": "PAN Card",
      "meta": "1.2 MB · 10 Jan 2024"
    },
    {
      "name": "Bank Statement (6M)",
      "meta": "4.7 MB · 05 Dec 2024"
    },
    {
      "name": "Source of Funds",
      "meta": "0.5 MB · 07 Dec 2024"
    },
    {
      "name": "KYC Form",
      "meta": "0.8 MB · 12 Mar 2024"
    }
  ],
  "documentsTotal": 5,
  "kyc": {
    "status": "Updated",
    "lastUpdated": "18 Sep 2024",
    "source": "KRA",
    "rows": [
      {
        "label": "KYC status",
        "value": "Updated"
      },
      {
        "label": "KYC updated on",
        "value": "18 Sep 2024"
      },
      {
        "label": "KYC declared on",
        "value": "12 Mar 2016"
      },
      {
        "label": "CKYC",
        "value": "Linked · **********8901"
      },
      {
        "label": "FATCA",
        "value": "Declared"
      },
      {
        "label": "Tax status",
        "value": "Individual · Resident"
      },
      {
        "label": "Annual income (KYC)",
        "value": "₹2.4 Cr – ₹5 Cr"
      },
      {
        "label": "Income declared on",
        "value": "18 Sep 2024"
      }
    ]
  }
};

// Connected accounts. x/y are positions on a 1140×720 canvas. source "IPRU records" = solid line, anything else = dashed.
export const network = {
  "mainId": "n01",
  "mainName": "R***** K. M*******",
  "riskColors": {
    "High": "#b3261e",
    "Medium": "#e77817",
    "Low": "#1e7a4c",
    "Not rated": "#3f4652"
  },
  "flagCodes": {
    "Sanctions": "S",
    "World-Check": "WC",
    "FATF": "F",
    "PEP": "P",
    "Public domain": "PD"
  },
  "relationshipTabs": [
    {
      "key": "all",
      "label": "All"
    },
    {
      "key": "joint",
      "label": "Joint Holders"
    },
    {
      "key": "nominee",
      "label": "Nominees"
    },
    {
      "key": "ubo",
      "label": "UBO"
    },
    {
      "key": "poa",
      "label": "POA"
    },
    {
      "key": "dependent",
      "label": "Dependents"
    },
    {
      "key": "entity",
      "label": "Entities"
    }
  ],
  "summaryGroups": [
    {
      "label": "Joint holders",
      "key": "joint"
    },
    {
      "label": "Nominees",
      "key": "nominee"
    },
    {
      "label": "UBO",
      "key": "ubo"
    },
    {
      "label": "POA holders",
      "key": "poa"
    },
    {
      "label": "Dependents",
      "key": "dependent"
    },
    {
      "label": "Entities / directors",
      "key": "entity"
    }
  ],
  "canvas": {
    "width": 1140,
    "height": 720
  },
  "nodes": [
    {
      "id": "n01",
      "name": "R***** K. M*******",
      "short": "R***** K. M.",
      "isOrg": false,
      "risk": "High",
      "score": 78,
      "pan": "ABCP*****R",
      "flags": [
        "PEP",
        "World-Check"
      ],
      "level": 0,
      "parent": null,
      "group": null,
      "x": 520,
      "y": 360,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Resident"
        },
        {
          "label": "Sub-operations",
          "value": "MF · SIF · AIF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹1.12 Cr"
        },
        {
          "label": "Current holding",
          "value": "₹89.4 L"
        },
        {
          "label": "Folios",
          "value": "41"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••345 · r***@r***.com"
        }
      ],
      "linkedCases": "3 linked cases",
      "holdings": {
        "ents": [
          "AMC",
          "GIFT City"
        ],
        "subs": {
          "MF": 74.2,
          "SIF": 12.5,
          "AIF": 25
        },
        "cur": 89.4,
        "red": 27.6
      }
    },
    {
      "id": "n02",
      "name": "S***** R.",
      "short": "S***** R.",
      "isOrg": false,
      "risk": "Low",
      "score": 22,
      "pan": "DEFT*****K",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "joint",
      "x": 400,
      "y": 215,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Resident"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹18.4 L"
        },
        {
          "label": "Current holding",
          "value": "₹21.0 L"
        },
        {
          "label": "Folios",
          "value": "3"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••902"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 18.4
        },
        "cur": 21,
        "red": 2
      }
    },
    {
      "id": "n03",
      "name": "A*** R.",
      "short": "A*** R.",
      "isOrg": false,
      "risk": "Low",
      "score": 18,
      "pan": "GIJK*****M",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "joint",
      "x": 610,
      "y": 195,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Resident"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹6.2 L"
        },
        {
          "label": "Current holding",
          "value": "₹7.1 L"
        },
        {
          "label": "Folios",
          "value": "1"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••114"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 6.2
        },
        "cur": 7.1,
        "red": 0
      }
    },
    {
      "id": "n04",
      "name": "P****** M*******",
      "short": "P****** M.",
      "isOrg": false,
      "risk": "Medium",
      "score": 41,
      "pan": "HJKL*****N",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "nominee",
      "x": 735,
      "y": 300,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Resident"
        },
        {
          "label": "Sub-operations",
          "value": "MF · AIF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹42.0 L"
        },
        {
          "label": "Current holding",
          "value": "₹47.5 L"
        },
        {
          "label": "Folios",
          "value": "4"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••345 · r***@r***.com"
        }
      ],
      "linkedCases": "1 linked case",
      "holdings": {
        "ents": [
          "AMC",
          "GIFT City"
        ],
        "subs": {
          "MF": 30,
          "AIF": 12
        },
        "cur": 47.5,
        "red": 3.5
      }
    },
    {
      "id": "n05",
      "name": "R* V******* Pvt Ltd",
      "short": "R* V*******",
      "isOrg": true,
      "risk": "High",
      "score": 82,
      "pan": "LNOP*****P",
      "flags": [
        "Sanctions",
        "Public domain"
      ],
      "level": 1,
      "parent": "n01",
      "group": "ubo",
      "x": 715,
      "y": 470,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Non-individual · Private Ltd"
        },
        {
          "label": "Sub-operations",
          "value": "MF · PMS"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹2.10 Cr"
        },
        {
          "label": "Current holding",
          "value": "₹1.86 Cr"
        },
        {
          "label": "Folios",
          "value": "6"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "a***@r***.com"
        }
      ],
      "linkedCases": "2 linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 130,
          "PMS": 80
        },
        "cur": 186,
        "red": 40
      }
    },
    {
      "id": "n06",
      "name": "S***** C**********",
      "short": "S***** C***.",
      "isOrg": true,
      "risk": "Not rated",
      "score": 47,
      "pan": "MNOP*****Q",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "entity",
      "x": 610,
      "y": 600,
      "isInvestor": false,
      "details": [
        {
          "label": "Recorded as",
          "value": "Director-linked company of R***** (MCA)"
        },
        {
          "label": "Source of record",
          "value": "MCA director records"
        },
        {
          "label": "Contact on record",
          "value": "i***@s***.in"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": null
    },
    {
      "id": "n07",
      "name": "D***** S*****",
      "short": "D***** S.",
      "isOrg": false,
      "risk": "Not rated",
      "score": 55,
      "pan": "NOPQ*****R",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "poa",
      "x": 440,
      "y": 580,
      "isInvestor": false,
      "details": [
        {
          "label": "Recorded as",
          "value": "POA holder on 3 of R*****’s folios"
        },
        {
          "label": "Source of record",
          "value": "POA registered 12 Jun 2021"
        },
        {
          "label": "Contact on record",
          "value": "+91 *****••219"
        }
      ],
      "linkedCases": "1 linked case",
      "holdings": null
    },
    {
      "id": "n08",
      "name": "K**** R.",
      "short": "K**** R.",
      "isOrg": false,
      "risk": "Low",
      "score": 8,
      "pan": "PQRS*****T",
      "flags": [],
      "level": 1,
      "parent": "n01",
      "group": "dependent",
      "x": 290,
      "y": 335,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Minor"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹3.5 L"
        },
        {
          "label": "Current holding",
          "value": "₹4.1 L"
        },
        {
          "label": "Folios",
          "value": "1"
        },
        {
          "label": "KYC status",
          "value": "Verified (guardian)"
        },
        {
          "label": "Contact",
          "value": "Via guardian R***** K. M*******"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 3.5
        },
        "cur": 4.1,
        "red": 0
      }
    },
    {
      "id": "n09",
      "name": "A**** T****** LLP",
      "short": "A**** T******",
      "isOrg": true,
      "risk": "High",
      "score": 91,
      "pan": "OPQR*****S",
      "flags": [
        "PEP",
        "Sanctions",
        "FATF"
      ],
      "level": 1,
      "parent": "n01",
      "group": "entity",
      "x": 320,
      "y": 480,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Non-individual · LLP"
        },
        {
          "label": "Sub-operations",
          "value": "AIF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹75.0 L"
        },
        {
          "label": "Current holding",
          "value": "₹69.2 L"
        },
        {
          "label": "Folios",
          "value": "2"
        },
        {
          "label": "KYC status",
          "value": "Under review"
        },
        {
          "label": "Contact",
          "value": "+91 *****••345"
        }
      ],
      "linkedCases": "3 linked cases",
      "holdings": {
        "ents": [
          "AMC",
          "Dubai"
        ],
        "subs": {
          "AIF": 75
        },
        "cur": 69.2,
        "red": 2
      }
    },
    {
      "id": "n10",
      "name": "S****** R.",
      "short": "S****** R.",
      "isOrg": false,
      "risk": "Not rated",
      "score": 10,
      "pan": "QRST*****U",
      "flags": [],
      "level": 2,
      "parent": "n02",
      "group": "joint",
      "x": 270,
      "y": 95,
      "isInvestor": false,
      "details": [
        {
          "label": "Recorded as",
          "value": "Nominee on S***** R.’s folios"
        },
        {
          "label": "Source of record",
          "value": "Nomination form, MF registration"
        },
        {
          "label": "Contact on record",
          "value": "+91 *****••560"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": null
    },
    {
      "id": "n11",
      "name": "P**** N***",
      "short": "P**** N.",
      "isOrg": false,
      "risk": "Low",
      "score": 15,
      "pan": "RSTU*****V",
      "flags": [],
      "level": 2,
      "parent": "n03",
      "group": "joint",
      "x": 700,
      "y": 75,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · Resident"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹9.8 L"
        },
        {
          "label": "Current holding",
          "value": "₹11.2 L"
        },
        {
          "label": "Folios",
          "value": "2"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••871"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 9.8
        },
        "cur": 11.2,
        "red": 0
      }
    },
    {
      "id": "n12",
      "name": "P****** J***",
      "short": "P****** J.",
      "isOrg": false,
      "risk": "Not rated",
      "score": 88,
      "pan": "STUV*****W",
      "flags": [
        "Sanctions",
        "World-Check"
      ],
      "level": 2,
      "parent": "n05",
      "group": "ubo",
      "x": 905,
      "y": 520,
      "isInvestor": false,
      "details": [
        {
          "label": "Recorded as",
          "value": "Director, R* V******* Pvt Ltd"
        },
        {
          "label": "Source of record",
          "value": "MCA director records"
        },
        {
          "label": "Contact on record",
          "value": "p***@z***.com"
        }
      ],
      "linkedCases": "2 linked cases",
      "holdings": null
    },
    {
      "id": "n13",
      "name": "M**** B****** Co.",
      "short": "M**** B******",
      "isOrg": true,
      "risk": "High",
      "score": 76,
      "pan": "TUVW*****X",
      "flags": [
        "Sanctions"
      ],
      "level": 2,
      "parent": "n09",
      "group": "entity",
      "x": 150,
      "y": 575,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Non-individual · Partnership"
        },
        {
          "label": "Sub-operations",
          "value": "PMS"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹1.40 Cr"
        },
        {
          "label": "Current holding",
          "value": "₹1.12 Cr"
        },
        {
          "label": "Folios",
          "value": "2"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "o***@m***.in"
        }
      ],
      "linkedCases": "1 linked case",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "PMS": 140
        },
        "cur": 112,
        "red": 10
      }
    },
    {
      "id": "n14",
      "name": "C***** Z*****",
      "short": "C***** Z.",
      "isOrg": false,
      "risk": "High",
      "score": 84,
      "pan": "UVWX*****Y",
      "flags": [
        "FATF",
        "Public domain"
      ],
      "level": 3,
      "parent": "n12",
      "group": "ubo",
      "x": 1060,
      "y": 430,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Individual · NRI"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹28.0 L"
        },
        {
          "label": "Current holding",
          "value": "₹12.3 L"
        },
        {
          "label": "Folios",
          "value": "2"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+971 **••4421"
        }
      ],
      "linkedCases": "1 linked case",
      "holdings": {
        "ents": [
          "AMC",
          "Dubai"
        ],
        "subs": {
          "MF": 28
        },
        "cur": 12.3,
        "red": 9
      }
    },
    {
      "id": "n15",
      "name": "Z***** E******",
      "short": "Z***** E**.",
      "isOrg": true,
      "risk": "Not rated",
      "score": 52,
      "pan": "VWXY*****Z",
      "flags": [],
      "level": 3,
      "parent": "n12",
      "group": "ubo",
      "x": 1040,
      "y": 630,
      "isInvestor": false,
      "details": [
        {
          "label": "Recorded as",
          "value": "Third-party payer for P****** J***"
        },
        {
          "label": "Source of record",
          "value": "Bank payment records"
        },
        {
          "label": "Contact on record",
          "value": "a***@z***.com"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": null
    },
    {
      "id": "n16",
      "name": "N*** T*******",
      "short": "N*** T*******",
      "isOrg": true,
      "risk": "Low",
      "score": 20,
      "pan": "WXYZ*****A",
      "flags": [],
      "level": 3,
      "parent": "n11",
      "group": "joint",
      "x": 870,
      "y": 40,
      "isInvestor": true,
      "details": [
        {
          "label": "Investor category",
          "value": "Non-individual · Proprietorship"
        },
        {
          "label": "Sub-operations",
          "value": "MF"
        },
        {
          "label": "Total investment (inception)",
          "value": "₹15.0 L"
        },
        {
          "label": "Current holding",
          "value": "₹16.4 L"
        },
        {
          "label": "Folios",
          "value": "1"
        },
        {
          "label": "KYC status",
          "value": "Verified"
        },
        {
          "label": "Contact",
          "value": "+91 *****••871"
        }
      ],
      "linkedCases": "No linked cases",
      "holdings": {
        "ents": [
          "AMC"
        ],
        "subs": {
          "MF": 15
        },
        "cur": 16.4,
        "red": 0
      }
    }
  ],
  "links": [
    {
      "from": "n01",
      "to": "n02",
      "role": "Joint holder on R*****’s folio",
      "matchedOn": [
        "Joint holding · Folio ******7890",
        "Address: ********"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n03",
      "role": "Joint holder on R*****’s folio",
      "matchedOn": [
        "Joint holding · Folio ******5790",
        "Bank a/c: ICICI ••7712"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n04",
      "role": "Nominee on R*****’s folios",
      "matchedOn": [
        "Nominee · 6 folios",
        "Mobile: +91 *****••345",
        "Email: r***@r***.com"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n05",
      "role": "UBO · 62% stake",
      "matchedOn": [
        "PAN: ABCP*****R (UBO declaration)"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n09",
      "role": "Connected entity",
      "matchedOn": [
        "Mobile: +91 *****••345"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n07",
      "role": "POA holder on R*****’s folios",
      "matchedOn": [
        "POA · 3 folios"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n08",
      "role": "Minor dependent of R*****",
      "matchedOn": [
        "Guardian: R***** K. M*******"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n01",
      "to": "n06",
      "role": "Director (4 cos.)",
      "matchedOn": [
        "Director (MCA) · DIN ****5512",
        "Address: ********"
      ],
      "source": "MCA",
      "article": null
    },
    {
      "from": "n05",
      "to": "n07",
      "role": "Authorised signatory",
      "matchedOn": [
        "Signatory",
        "Mobile: +91 *****••219"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n06",
      "to": "n05",
      "role": "Shared address",
      "matchedOn": [
        "Registered address: ********"
      ],
      "source": "MCA",
      "article": null
    },
    {
      "from": "n08",
      "to": "n02",
      "role": "Alternate guardian",
      "matchedOn": [
        "Guardian (alt.): S***** R."
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n05",
      "to": "n12",
      "role": "Director",
      "matchedOn": [
        "Director (MCA) · DIN ****1873",
        "Email: p***@z***.com"
      ],
      "source": "MCA",
      "article": null
    },
    {
      "from": "n09",
      "to": "n13",
      "role": "Counterparty",
      "matchedOn": [
        "Bank a/c: Kotak ••6620"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n03",
      "to": "n11",
      "role": "Joint holder",
      "matchedOn": [
        "Joint holding · Folio ******3345"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n02",
      "to": "n10",
      "role": "Nominee",
      "matchedOn": [
        "Nominee · Folio ******2231"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n12",
      "to": "n14",
      "role": "Associate",
      "matchedOn": [
        "Mobile: +971 **••4421"
      ],
      "source": "World-Check",
      "article": null
    },
    {
      "from": "n12",
      "to": "n15",
      "role": "Third-party payer",
      "matchedOn": [
        "Bank a/c: Axis ••3307"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n11",
      "to": "n16",
      "role": "Proprietor",
      "matchedOn": [
        "PAN: RSTU*****V"
      ],
      "source": "IPRU records",
      "article": null
    },
    {
      "from": "n09",
      "to": "n12",
      "role": "Named together in a news report",
      "matchedOn": [
        "News article · 14 Oct 2024"
      ],
      "source": "Public domain",
      "article": {
        "title": "Bullion traders under ED scanner over round-tripping; partners named",
        "publisher": "Business Daily (sample source)",
        "date": "14 Oct 2024",
        "url": "https://example.com/news/bullion-traders-ed-scanner"
      }
    }
  ]
};

// Case / alert history
export const cases = [
  {
    "id": "CSE-2024-9201",
    "alertId": "ALT-2024-4501",
    "code": "PD",
    "description": "Public Domain",
    "risk": "High",
    "subOperation": "MF",
    "status": "Under Review · Analyst",
    "created": "03 Dec 2024",
    "closed": "—",
    "isOpen": true,
    "remark": "Public domain screening links the investor to R* V******* sanctions coverage. Reviewing source of funds for the ₹25 L lumpsum of 12 Dec."
  },
  {
    "id": "CSE-2024-8840",
    "alertId": "ALT-2024-4103",
    "code": "413",
    "description": "High Amount Redemption",
    "risk": "High",
    "subOperation": "MF",
    "status": "Under Review · Checker",
    "created": "02 Dec 2024",
    "closed": "—",
    "isOpen": true,
    "remark": "₹18 L redemption credited to a bank account added in Oct 2024. Awaiting investor clarification."
  },
  {
    "id": "CSE-2024-7712",
    "alertId": "ALT-2024-3398",
    "code": "PEP",
    "description": "Politically Exposed Person",
    "risk": "High",
    "subOperation": "MF",
    "status": "Reported to FIU",
    "created": "12 Aug 2024",
    "closed": "30 Sep 2024",
    "isOpen": false,
    "remark": "PEP status confirmed via World-Check. STR filed with FIU-IND."
  },
  {
    "id": "CSE-2024-5120",
    "alertId": "ALT-2024-2051",
    "code": "WC",
    "description": "World-Check Match",
    "risk": "Medium",
    "subOperation": "AIF",
    "status": "Closed · Watchlist",
    "created": "15 Apr 2024",
    "closed": "20 May 2024",
    "isOpen": false,
    "remark": "Partial name match. Added to internal watchlist for 12 months."
  },
  {
    "id": "CSE-2023-7901",
    "alertId": "ALT-2023-3091",
    "code": "413",
    "description": "High Amount Redemption",
    "risk": "Medium",
    "subOperation": "AIF",
    "status": "Closed · Not Suspicious",
    "created": "04 Nov 2023",
    "closed": "22 Nov 2023",
    "isOpen": false,
    "remark": "Redemption used for a property purchase; sale deed verified."
  },
  {
    "id": "CSE-2023-4410",
    "alertId": "ALT-2023-1877",
    "code": "810",
    "description": "Watchlist",
    "risk": "Low",
    "subOperation": "MF",
    "status": "Closed · Exception",
    "created": "10 May 2023",
    "closed": "02 Jun 2023",
    "isOpen": false,
    "remark": "Exception approved by the AML committee; known business inflow."
  }
];

// Initiate Profile Screening dialog options
export const initiateSubOperations = [
  {
    "code": "MF",
    "name": "Mutual Fund"
  },
  {
    "code": "SIF",
    "name": "Specialised Investment Fund"
  },
  {
    "code": "AIF",
    "name": "Alternative Investment Fund"
  },
  {
    "code": "PMS",
    "name": "Portfolio Management Services"
  }
];

