// Auto-synced server catalog manifest (no image asset imports) for authoritative pricing & stock verification
export interface ServerCatalogItem {
  id: string;
  sku: string;
  name: string;
  price: number;
}

export interface ServerCountyHub {
  id: string;
  county: string;
  mainTown: string;
  tailgateCost: number;
  depotPickupCost: number;
}

export const SERVER_CATALOG_ITEMS: Record<string, ServerCatalogItem> = {
  "hs-dc-80k": {
    "id": "hs-dc-80k",
    "sku": "HS-DC2000-BLU",
    "name": "Industrial Dust Collector Machine HaoSail DC-2000",
    "price": 50000
  },
  "hs-tc-210k": {
    "id": "hs-tc-210k",
    "sku": "HS-TC950-BLU",
    "name": "Tyre Changer Machine HaoSail TC-950 Semi-Automatic",
    "price": 220000
  },
  "hs-cnc-1650k": {
    "id": "hs-cnc-1650k",
    "sku": "HS-CNC1325-PRO",
    "name": "CNC Router Machine HaoSail CNC-1325 Industrial 4x8ft",
    "price": 1500000
  },
  "hs-wm-270k": {
    "id": "hs-wm-270k",
    "sku": "HS-WS30-MIL",
    "name": "Woodworking Spindle Shaper & Miller Machine HaoSail MX-30",
    "price": 280000
  },
  "hs-eb-1700k": {
    "id": "hs-eb-1700k",
    "sku": "HS-EB500-AUTO",
    "name": "Automatic Edge Banding Machine HaoSail MF342 / DW902",
    "price": 1500000
  },
  "hs-pt-29k": {
    "id": "hs-pt-29k",
    "sku": "HS-PT2500-HYD",
    "name": "Hydraulic Pallet Truck Machine HaoSail PT-2500 Heavy-Duty",
    "price": 29500
  },
  "hs-ps-575k": {
    "id": "hs-ps-575k",
    "sku": "HS-PS3200-SLD",
    "name": "Sliding Table Panel Saw Machine HaoSail PS-3200 Precision",
    "price": 580000
  },
  "hs-bs-98k": {
    "id": "hs-bs-98k",
    "sku": "HS-BS600-SHP",
    "name": "Circular Blade Sharpener Machine HaoSail BS-600 Heavy-Duty",
    "price": 70000
  },
  "hs-wt-330k": {
    "id": "hs-wt-330k",
    "sku": "HS-TH500-PLN",
    "name": "Wood Thicknesser Machine HaoSail TH-500 Industrial 20\"",
    "price": 450000
  },
  "hs-sb-1650k": {
    "id": "hs-sb-1650k",
    "sku": "HS-SB7000-IND",
    "name": "Down-Draft Diesel Spray Booth Machine HaoSail SB-7000 Industrial",
    "price": 1700000
  },
  "hs-cs-250k": {
    "id": "hs-cs-250k",
    "sku": "HS-CS3000-PRO",
    "name": "Workshop Circular Saw Machine HaoSail CS-3000 Heavy",
    "price": 270000
  },
  "hs-bs-250k": {
    "id": "hs-bs-250k",
    "sku": "HS-BS400-WOD",
    "name": "Woodworking Bandsaw Machine HaoSail BS-400 16\" Heavy",
    "price": 280000
  },
  "hs-4p-570k": {
    "id": "hs-4p-570k",
    "sku": "HS-4PL5000-AUT",
    "name": "Four Post Lift Machine HaoSail 4P-5000 5.0 Tonne",
    "price": 550000
  },
  "hs-sp-40k": {
    "id": "hs-sp-40k",
    "sku": "HS-SP20-HYD",
    "name": "Hydraulic Workshop Press Bench Machine HaoSail SP-20 20-Ton Heavy",
    "price": 35000
  },
  "hs-pgp-40k": {
    "id": "hs-pgp-40k",
    "sku": "HS-PGP50-PMP",
    "name": "Pneumatic Grease Pump Machine HaoSail PGP-50 (50kg) High-Pressure Kit",
    "price": 50000
  },
  "hs-pt-420k": {
    "id": "hs-pt-420k",
    "sku": "HS-FS310-CMB",
    "name": "Surface Planer & Thicknesser Machine HaoSail FS-310 Combined",
    "price": 420000
  },
  "hs-wm-250k": {
    "id": "hs-wm-250k",
    "sku": "HS-MS750-CHIS",
    "name": "Hollow Chisel Mortiser Machine HaoSail MS-750 Heavy",
    "price": 220000
  },
  "hs-bsm-1250k": {
    "id": "hs-bsm-1250k",
    "sku": "HS-BSM800-SAW",
    "name": "Horizontal Band Sawmill Machine HaoSail BSM-800 Industrial",
    "price": 1250000
  },
  "hs-fg-200k": {
    "id": "hs-fg-200k",
    "sku": "HS-FG300-CON",
    "name": "Concrete Floor Grinder Machine HaoSail FG-300 Commercial",
    "price": 200000
  },
  "hs-vac-40k": {
    "id": "hs-vac-40k",
    "sku": "HS-WD80-VAC",
    "name": "Wet & Dry Vacuum Cleaner Machine HaoSail WD-80 Dual-Motor Industrial",
    "price": 45000
  },
  "hs-3da-1200k": {
    "id": "hs-3da-1200k",
    "sku": "HS-3DA900-CAM",
    "name": "3D Wheel Alignment Machine HaoSail 3D-900 High-Precision",
    "price": 1050000
  },
  "hs-wb-210k": {
    "id": "hs-wb-210k",
    "sku": "HS-WB800-LED",
    "name": "Wheel Balancer Machine HaoSail HWB-60C / WB-800 Dynamic",
    "price": 220000
  },
  "hs-2p-380k": {
    "id": "hs-2p-380k",
    "sku": "HS-2PL4000-CLR",
    "name": "Two Post Lift Machine HaoSail 2P-4000 4.0 Tonne Clear-Floor",
    "price": 350000
  },
  "hs-pt-110k": {
    "id": "hs-pt-110k",
    "sku": "HS-PT36-CON",
    "name": "Concrete Power Trowel Machine HaoSail PT-36 36\" Walk-Behind",
    "price": 110000
  },
  "hs-pc-100k": {
    "id": "hs-pc-100k",
    "sku": "HS-PC90-VIB",
    "name": "Vibratory Plate Compactor Machine HaoSail PC-90 90kg Heavy",
    "price": 100000
  },
  "hs-rr-700k": {
    "id": "hs-rr-700k",
    "sku": "HS-RR800-DRM",
    "name": "Double Drum Vibratory Road Roller Machine HaoSail RR-800 800kg",
    "price": 700000
  },
  "hs-cv-60k": {
    "id": "hs-cv-60k",
    "sku": "HS-CV2200-POK",
    "name": "Concrete Poker Vibrator Machine HaoSail CV-2200 Industrial",
    "price": 60000
  },
  "hs-tr-100k": {
    "id": "hs-tr-100k",
    "sku": "HS-TR75-RAM",
    "name": "Tamping Rammer Machine HaoSail TR-75 75kg (Jumping Jack)",
    "price": 100000
  },
  "hs-fm-60k": {
    "id": "hs-fm-60k",
    "sku": "HS-FM500-AIR",
    "name": "Pneumatic Foam Generator Machine HaoSail FM-500 Stainless",
    "price": 45000
  },
  "hs-cm-450k": {
    "id": "hs-cm-450k",
    "sku": "HS-CM400-HYD",
    "name": "Hydraulic Hopper Concrete Mixer Machine HaoSail CM-400 400L",
    "price": 450000
  },
  "hs-od-40k": {
    "id": "hs-od-40k",
    "sku": "HS-OD80-AIR",
    "name": "Waste Oil Drainer & Extractor Machine HaoSail OD-80 (70L Normal Head)",
    "price": 40000
  },
  "hs-ag-80k": {
    "id": "hs-ag-80k",
    "sku": "HS-AG150-DIG",
    "name": "Digital Tyre Inflation Station Machine HaoSail AG-150 Commercial",
    "price": 90000
  },
  "hs-ac-180k": {
    "id": "hs-ac-180k",
    "sku": "HS-AC3000-BLU",
    "name": "Industrial Air Compressor Machine HaoSail AC-3000 Belt-Drive (200L)",
    "price": 120000
  },
  "hs-tc-95k": {
    "id": "hs-tc-95k",
    "sku": "HS-TC7D-MEC",
    "name": "Mobile Tool Cabinet Machine HaoSail TC-7D Multi-Drawer Auto Shop",
    "price": 95000
  },
  "hs-gc-1450k": {
    "id": "hs-gc-1450k",
    "sku": "HS-GC500-FRM",
    "name": "Auto Body Frame Machine HaoSail GC-500 Heavy Girder Corrector",
    "price": 1450000
  },
  "hs-gpw-120k": {
    "id": "hs-gpw-120k",
    "sku": "HS-PW2500-GAS",
    "name": "Gasoline High Pressure Washer Machine HaoSail PW-2500 Heavy-Duty",
    "price": 80000
  },
  "hs-epw-175k": {
    "id": "hs-epw-175k",
    "sku": "HS-PW3000-ELE",
    "name": "Electric High Pressure Washer Machine HaoSail PW-3000 Commercial Triplex",
    "price": 150000
  },
  "hs-vlc-45k": {
    "id": "hs-vlc-45k",
    "sku": "HS-VZ500-TYR",
    "name": "Tyre Tube & Plate Vulcanizer Machine HaoSail VZ-500 Temperature-Adjustable",
    "price": 50000
  },
  "hs-gg-95k": {
    "id": "hs-gg-95k",
    "sku": "HS-GG7500-GAS",
    "name": "Open Frame Gasoline Generator Machine HaoSail GG-7500 Commercial",
    "price": 95000
  },
  "hs-dg-145k": {
    "id": "hs-dg-145k",
    "sku": "HS-DG10000-DSL",
    "name": "Open Frame Diesel Generator Machine HaoSail DG-10000 KT10000LE3",
    "price": 145000
  },
  "hs-sdg-680k": {
    "id": "hs-sdg-680k",
    "sku": "HS-SG20-CAN",
    "name": "Soundproof Diesel Generator Machine HaoSail SG-20 Silent Canopy",
    "price": 680000
  },
  "hs-sl-435k": {
    "id": "hs-sl-435k",
    "sku": "HS-HSL350C-LFT",
    "name": "Hydraulic Mid-Rise Scissor Car Lift HaoSail HSL-350C (3.5-Ton)",
    "price": 550000
  },
  "hs-acr-365k": {
    "id": "hs-acr-365k",
    "sku": "HS-AC600-R134",
    "name": "Automatic Car A/C Refrigerant Recovery & Recharge Station HaoSail X568 / AC-600",
    "price": 350000
  },
  "hs-obd-68k": {
    "id": "hs-obd-68k",
    "sku": "HS-OBD90-PRO",
    "name": "Pro Bi-Directional Automotive Diagnostic Scanner HaoSail HS-OBD90",
    "price": 68000
  },
  "hs-dp-85k": {
    "id": "hs-dp-85k",
    "sku": "HS-DP3500-SPT",
    "name": "Auto Body Dent Puller & Panel Spot Welder HaoSail DP-3500",
    "price": 85000
  },
  "hs-bc-24k": {
    "id": "hs-bc-24k",
    "sku": "HS-BC600-STR",
    "name": "Commercial 12V/24V Battery Charger & Boost Starter HaoSail BC-600",
    "price": 50000
  },
  "hs-fj-28k": {
    "id": "hs-fj-28k",
    "sku": "HS-FJ4000-LP",
    "name": "Dual-Pump Low-Profile Hydraulic Floor Jack HaoSail FJ-4000 (4.0-Ton)",
    "price": 28000
  },
  "hs-tj-52k": {
    "id": "hs-tj-52k",
    "sku": "HS-TJ600-TEL",
    "name": "Telescopic Hydraulic Transmission Jack HaoSail TJ-600 (0.6-Ton)",
    "price": 52000
  },
  "hs-ec-56k": {
    "id": "hs-ec-56k",
    "sku": "HS-EC3000-FLD",
    "name": "Folding Hydraulic Workshop Engine Crane HaoSail EC-3000 (3.0-Ton)",
    "price": 56000
  },
  "hs-mts-29k": {
    "id": "hs-mts-29k",
    "sku": "HS-MTS186-CRV",
    "name": "186-Piece Master Mechanic Rolling Tool Case HaoSail MTS-186",
    "price": 29000
  },
  "hs-zx-24k": {
    "id": "hs-zx-24k",
    "sku": "HS-ZX7315-ARC",
    "name": "Industrial IGBT Inverter Arc Welder HaoSail ZX7-315 (315A)",
    "price": 24000
  },
  "hs-mig-125k": {
    "id": "hs-mig-125k",
    "sku": "HS-NBC300-MIG",
    "name": "CO2 / MIG-300 Semi-Automatic Industrial Welder HaoSail NBC-300",
    "price": 125000
  },
  "hs-dwg-155k": {
    "id": "hs-dwg-155k",
    "sku": "HS-DGW220-ARC",
    "name": "Diesel Engine Welding Generator Set HaoSail DGW-220 (220A / 6.5 kVA)",
    "price": 155000
  },
  "hs-ml-485k": {
    "id": "hs-ml-485k",
    "sku": "HS-CQ6236-LTH",
    "name": "Precision Geared-Head Horizontal Metal Lathe HaoSail CQ-6236",
    "price": 485000
  },
  "hs-dp-42k": {
    "id": "hs-dp-42k",
    "sku": "HS-Z4116-DRL",
    "name": "Heavy-Duty 16mm Cast-Iron Bench Drill Press HaoSail Z4116",
    "price": 42000
  },
  "hs-bg-13k": {
    "id": "hs-bg-13k",
    "sku": "HS-MD200-GRN",
    "name": "8-Inch Heavy-Duty Electric Bench Grinder HaoSail MD-200",
    "price": 13500
  },
  "hs-mc-19k": {
    "id": "hs-mc-19k",
    "sku": "HS-J3G355-SAW",
    "name": "14-Inch Industrial Metal Cut-Off Chop Saw HaoSail J3G-355",
    "price": 19500
  },
  "hs-pb-28k": {
    "id": "hs-pb-28k",
    "sku": "HS-SWG3-BND",
    "name": "Hydraulic Steel Pipe & Tube Bender HaoSail SWG-3 (16-Ton)",
    "price": 28000
  },
  "hs-rc-145k": {
    "id": "hs-rc-145k",
    "sku": "HS-HQ450-CUT",
    "name": "Walk-Behind Concrete & Asphalt Road Cutter HaoSail HQ-450 (18\")",
    "price": 145000
  },
  "hs-hb-145k": {
    "id": "hs-hb-145k",
    "sku": "HS-HB21-BOR",
    "name": "Cabinet Hinge & Multi-Spindle Boring Machine HaoSail HB-21",
    "price": 145000
  },
  "hs-ws-580k": {
    "id": "hs-ws-580k",
    "sku": "HS-WB630-SND",
    "name": "Industrial Wide-Belt Wood Calibrating Sander HaoSail WB-630",
    "price": 580000
  },
  "hs-cw-130k": {
    "id": "hs-cw-130k",
    "sku": "HS-ML393-5IN1",
    "name": "5-in-1 Multi-Function Combination Woodworking Machine HaoSail ML-393",
    "price": 180000
  },
  "hs-ses-340k": {
    "id": "hs-ses-340k",
    "sku": "HS-CTD1530-STK",
    "name": "Semi-Electric Hydraulic Pallet Stacker HaoSail CTD-1530 (1.5T / 3.0m)",
    "price": 340000
  },
  "hs-df-3650k": {
    "id": "hs-df-3650k",
    "sku": "HS-CPCD30-FRK",
    "name": "3.0-Ton Diesel Counterbalance Forklift HaoSail CPCD-30",
    "price": 3650000
  },
  "hs-rh-18k": {
    "id": "hs-rh-18k",
    "sku": "HS-HSZ2T-RIG",
    "name": "2-Ton Chain Block Hoist & Polyester Sling Kit HaoSail HSZ-2T",
    "price": 18500
  },
  "hs-wp-68k": {
    "id": "hs-wp-68k",
    "sku": "HS-DP80-PMP",
    "name": "3-Inch Heavy-Duty Diesel Water Pump HaoSail DP-80 (10 HP)",
    "price": 68000
  },
  "hs-sac-34k": {
    "id": "hs-sac-34k",
    "sku": "HS-OFS50-AIR",
    "name": "Oil-Free Silent Dual-Motor Air Compressor HaoSail OFS-50 (50L)",
    "price": 34000
  },
  "hs-rh-16k": {
    "id": "hs-rh-16k",
    "sku": "HS-RH1500-KIT",
    "name": "1500W SDS-Max Rotary Hammer & Pneumatic Wrench Kit HaoSail RH-1500",
    "price": 16500
  },
  "hs-tc-full-280k": {
    "id": "hs-tc-full-280k",
    "sku": "HS-TC980-AST",
    "name": "Full-Arm Assist Tyre Changer Machine HaoSail TC-980 Tilt-Back",
    "price": 280000
  },
  "hs-tc-trk-950k": {
    "id": "hs-tc-trk-950k",
    "sku": "HS-TTC560-TRK",
    "name": "Heavy Truck & Bus Tyre Changer Machine HaoSail TTC-560 Electro-Hydraulic",
    "price": 950000
  },
  "hs-vlc-trk-90k": {
    "id": "hs-vlc-trk-90k",
    "sku": "HS-VZ900-TRK",
    "name": "Heavy Truck & Tractor Tyre Vulcanizer Machine HaoSail VZ-900 Pedestal",
    "price": 90000
  },
  "hs-sl-high-1000k": {
    "id": "hs-sl-high-1000k",
    "sku": "HS-HSL4000-HGH",
    "name": "High-Rise Scissor Alignment Car Lift HaoSail HSL-4000 (4.0-Ton)",
    "price": 1000000
  },
  "hs-pit-ong-400k": {
    "id": "hs-pit-ong-400k",
    "sku": "HS-PR400-ONG",
    "name": "On-Ground Inspection Pit Rack Alignment Platform HaoSail PR-400",
    "price": 400000
  },
  "hs-pit-ing-450k": {
    "id": "hs-pit-ing-450k",
    "sku": "HS-PR450-ING",
    "name": "In-Ground Flush Inspection Pit Rack Alignment System HaoSail PR-450",
    "price": 450000
  },
  "hs-spr-man-40k": {
    "id": "hs-spr-man-40k",
    "sku": "HS-SC1000-MAN",
    "name": "Manual Floor Coil & MacPherson Strut Spring Compressor HaoSail SC-1000",
    "price": 40000
  },
  "hs-spr-hyd-45k": {
    "id": "hs-spr-hyd-45k",
    "sku": "HS-HSC1500-HYD",
    "name": "Hydraulic Foot-Operated Coil Spring Compressor HaoSail HSC-1500 (1.5-Ton)",
    "price": 45000
  },
  "hs-sst-3t-4k": {
    "id": "hs-sst-3t-4k",
    "sku": "HS-JS3T-PAIR",
    "name": "3-Tonne Heavy-Duty Safety Axle Jack Stands (Pair) HaoSail JS-3T",
    "price": 4000
  },
  "hs-sst-6t-8k": {
    "id": "hs-sst-6t-8k",
    "sku": "HS-JS6T-PAIR",
    "name": "6-Tonne Commercial Truck Safety Axle Stands (Pair) HaoSail JS-6T",
    "price": 8000
  },
  "hs-fj-5t-90k": {
    "id": "hs-fj-5t-90k",
    "sku": "HS-FJ5000-HD",
    "name": "Long-Reach 5-Tonne Commercial Trolley Floor Jack HaoSail FJ-5000",
    "price": 90000
  },
  "hs-fj-10t-120k": {
    "id": "hs-fj-10t-120k",
    "sku": "HS-FJ10T-TRK",
    "name": "Heavy Bus & Truck 10-Tonne Commercial Trolley Floor Jack HaoSail FJ-10T",
    "price": 120000
  },
  "hs-od-lux-45k": {
    "id": "hs-od-lux-45k",
    "sku": "HS-OD70L-LUX",
    "name": "70L Luxury-Head Pneumatic Waste Oil Drainer HaoSail OD-70L (Glass Cup)",
    "price": 45000
  },
  "hs-pgp-13k-30k": {
    "id": "hs-pgp-13k-30k",
    "sku": "HS-PGP13-PMP",
    "name": "Portable 13kg Pneumatic Greasing Machine HaoSail PGP-13",
    "price": 30000
  },
  "hs-pgp-8l-10k": {
    "id": "hs-pgp-8l-10k",
    "sku": "HS-GM08L-MAN",
    "name": "Portable 8-Litre Manual Foot-Operated Grease Pump HaoSail GM-08L",
    "price": 10000
  },
  "hs-sb-ir-1500k": {
    "id": "hs-sb-ir-1500k",
    "sku": "HS-SB6800-IR",
    "name": "Electric Infrared Auto Spray Booth Machine HaoSail SB-6800IR",
    "price": 1500000
  },
  "hs-bt-40k": {
    "id": "hs-bt-40k",
    "sku": "HS-DY3015C-BAT",
    "name": "Digital 12V/24V Battery Tester & Thermal Printer Analyzer HaoSail DY3015C",
    "price": 40000
  },
  "hs-tt-144-45k": {
    "id": "hs-tt-144-45k",
    "sku": "HS-TT144-SET",
    "name": "144-Piece 5-Drawer Loaded Mechanic Tool Trolley HaoSail TT-144",
    "price": 45000
  },
  "hs-tt-353-220k": {
    "id": "hs-tt-353-220k",
    "sku": "HS-TT353-PRO",
    "name": "353-Piece 7-Drawer Master Loaded Tool Trolley HaoSail TT-353",
    "price": 220000
  },
  "hs-iw-half-30k": {
    "id": "hs-iw-half-30k",
    "sku": "HS-IW12-KIT",
    "name": "1/2-Inch Air Impact Wrench & Case Kit HaoSail IW-12 Twin-Hammer",
    "price": 30000
  },
  "hs-iw-1in-85k": {
    "id": "hs-iw-1in-85k",
    "sku": "HS-IW25T-TRK",
    "name": "1-Inch Heavy Truck Air Impact Wrench Kit HaoSail IW-25T (3,200 Nm)",
    "price": 85000
  },
  "hs-ac-100e-80k": {
    "id": "hs-ac-100e-80k",
    "sku": "HS-AC100E-ELE",
    "name": "Belt-Drive Air Compressor Machine HaoSail AC-100E (100L Electric)",
    "price": 80000
  },
  "hs-ac-100p-70k": {
    "id": "hs-ac-100p-70k",
    "sku": "HS-AC100P-PET",
    "name": "Petrol Engine Mobile Air Compressor Machine HaoSail AC-100P (100L)",
    "price": 70000
  },
  "hs-ac-300e-150k": {
    "id": "hs-ac-300e-150k",
    "sku": "HS-AC300-IND",
    "name": "Industrial Belt-Drive Air Compressor Machine HaoSail AC-300 (300L)",
    "price": 150000
  },
  "hs-ac-500e-200k": {
    "id": "hs-ac-500e-200k",
    "sku": "HS-AC500-HVY",
    "name": "Heavy Commercial Air Compressor Machine HaoSail AC-500 (500L / 10 HP)",
    "price": 200000
  },
  "hs-sp-30t-90k": {
    "id": "hs-sp-30t-90k",
    "sku": "HS-SP30-HYD",
    "name": "Hydraulic Workshop H-Frame Press Machine HaoSail SP-30 (30-Ton)",
    "price": 90000
  },
  "hs-cw-1400-75k": {
    "id": "hs-cw-1400-75k",
    "sku": "HS-CW1400-PRO",
    "name": "Commercial High-Pressure Car Wash Machine HaoSail CW-1400 (1,400 PSI)",
    "price": 75000
  },
  "hs-cw-1450-85k": {
    "id": "hs-cw-1450-85k",
    "sku": "HS-CW1450-HVY",
    "name": "Heavy Commercial Car Wash Machine HaoSail CW-1450 (1,450 PSI / Stainless)",
    "price": 85000
  },
  "hs-vac-40k-sgl": {
    "id": "hs-vac-40k-sgl",
    "sku": "HS-WD60S-VAC",
    "name": "Single-Motor Wet & Dry Vacuum Cleaner HaoSail WD-60S (60L Stainless)",
    "price": 40000
  },
  "hs-fm-pls-45k": {
    "id": "hs-fm-pls-45k",
    "sku": "HS-FM500P-PLS",
    "name": "Pneumatic Car Wash Foam Generator HaoSail FM-500P (70L Polymer)",
    "price": 45000
  },
  "hs-fm-mtl-40k": {
    "id": "hs-fm-mtl-40k",
    "sku": "HS-FM500M-MTL",
    "name": "Pneumatic Car Wash Foam Generator HaoSail FM-500M (70L Painted Steel)",
    "price": 40000
  },
  "hs-cw-16in-260k": {
    "id": "hs-cw-16in-260k",
    "sku": "HS-ML400-16IN",
    "name": "Large 16-Inch Multi-Function Woodworking Machine HaoSail ML-400",
    "price": 260000
  },
  "hs-wp-280k": {
    "id": "hs-wp-280k",
    "sku": "HS-WP400-PLN",
    "name": "Heavy Cast-Iron Surface Wood Planer (Jointer) HaoSail WP-400 (16\")",
    "price": 280000
  },
  "hs-eb-mf362-1200k": {
    "id": "hs-eb-mf362-1200k",
    "sku": "HS-MF362-EGB",
    "name": "Automatic Edge Banding Machine HaoSail MF362 High-Speed (6-Function)",
    "price": 1200000
  },
  "hs-eb-xzf450-1200k": {
    "id": "hs-eb-xzf450-1200k",
    "sku": "HS-XZF450-EGB",
    "name": "Automatic Edge Banding Machine HaoSail XZF450 PLC Edition",
    "price": 1200000
  },
  "acc-wood-1": {
    "id": "acc-wood-1",
    "sku": "ACC-BLD-1080",
    "name": "Freud Industrial 10\" 80-Tooth Carbide Finish Blade",
    "price": 14500
  },
  "acc-wood-2": {
    "id": "acc-wood-2",
    "sku": "ACC-DUC-415M",
    "name": "HaoSail 4-Inch Heavy-Duty Anti-Static Clear Flex Hose (15m)",
    "price": 12000
  },
  "acc-wood-3": {
    "id": "acc-wood-3",
    "sku": "ACC-SFT-FTB2",
    "name": "Micro-Dial Safety Push Block & Dual Featherboard Kit",
    "price": 7800
  },
  "acc-wood-4": {
    "id": "acc-wood-4",
    "sku": "ACC-PLN-KNV3",
    "name": "HSS Replacement Planer & Jointer Knives (3-Piece Matched Set)",
    "price": 16500
  },
  "acc-auto-1": {
    "id": "acc-auto-1",
    "sku": "ACC-HYD-OIL20",
    "name": "Mobil DTE 25 / ISO VG 46 Anti-Wear Hydraulic Fluid (20 Litres)",
    "price": 18500
  },
  "acc-auto-2": {
    "id": "acc-auto-2",
    "sku": "ACC-PAD-PU04",
    "name": "Heavy-Duty Polyurethane Frame Cradle Pads (Set of 4)",
    "price": 9800
  },
  "acc-auto-3": {
    "id": "acc-auto-3",
    "sku": "ACC-BLT-M1816",
    "name": "High-Tensile Concrete Anchor Bolts M18 x 160mm (16-Pack)",
    "price": 11200
  },
  "acc-auto-4": {
    "id": "acc-auto-4",
    "sku": "ACC-INF-DGT01",
    "name": "Digital Tire Inflator with Calibrated Backlit Pressure Gauge",
    "price": 6500
  },
  "acc-wld-1": {
    "id": "acc-wld-1",
    "sku": "ACC-WLD-HLM01",
    "name": "Auto-Darkening True-Color Solar Welding Helmet (DIN 9–13)",
    "price": 6800
  },
  "acc-wld-2": {
    "id": "acc-wld-2",
    "sku": "ACC-MIG-0815K",
    "name": "ER70S-6 Copper-Coated MIG Solid Welding Wire 0.8mm (15 kg Spool)",
    "price": 5400
  },
  "acc-wld-3": {
    "id": "acc-wld-3",
    "sku": "ACC-LTH-IND10",
    "name": "10-Piece Indexable Carbide Turning Tool Holder & Insert Kit (16mm)",
    "price": 12500
  },
  "acc-con-1": {
    "id": "acc-con-1",
    "sku": "ACC-CMP-MAT01",
    "name": "Polyurethane Compaction Protection Mat for Plate Compactors",
    "price": 13500
  },
  "acc-con-2": {
    "id": "acc-con-2",
    "sku": "ACC-DMD-14CON",
    "name": "14\" Premium Laser-Welded Diamond Asphalt & Concrete Cutting Disc",
    "price": 17800
  },
  "acc-con-3": {
    "id": "acc-con-3",
    "sku": "ACC-PKR-3806M",
    "name": "Heavy-Duty Vibratory Poker Shaft 38mm x 6m Flexible Needle",
    "price": 15000
  },
  "acc-wks-1": {
    "id": "acc-wks-1",
    "sku": "ACC-PRS-MND08",
    "name": "8-Piece Multi-Size Press Pin & Bushing Removal Mandrel Set",
    "price": 16800
  },
  "acc-wks-2": {
    "id": "acc-wks-2",
    "sku": "ACC-PRS-GAU60",
    "name": "Industrial Glycerin-Filled Hydraulic Gauge with Quick Disconnect",
    "price": 8900
  },
  "acc-wks-3": {
    "id": "acc-wks-3",
    "sku": "ACC-MET-DIL01",
    "name": "Magnetic Base Heavy-Duty Dial Indicator (0.01mm Precision)",
    "price": 11500
  }
};

export const SERVER_COUNTY_HUBS: Record<string, ServerCountyHub> = {
  "nairobi": {
    "id": "nairobi",
    "county": "Nairobi County",
    "mainTown": "Nairobi",
    "tailgateCost": 3500,
    "depotPickupCost": 0
  },
  "kiambu": {
    "id": "kiambu",
    "county": "Kiambu County",
    "mainTown": "Thika / Ruiru",
    "tailgateCost": 4500,
    "depotPickupCost": 0
  },
  "machakos": {
    "id": "machakos",
    "county": "Machakos County",
    "mainTown": "Mlolongo / Athi River",
    "tailgateCost": 4500,
    "depotPickupCost": 0
  },
  "mombasa": {
    "id": "mombasa",
    "county": "Mombasa County",
    "mainTown": "Mombasa",
    "tailgateCost": 9500,
    "depotPickupCost": 2500
  },
  "nakuru": {
    "id": "nakuru",
    "county": "Nakuru County",
    "mainTown": "Nakuru",
    "tailgateCost": 8500,
    "depotPickupCost": 2000
  },
  "kisumu": {
    "id": "kisumu",
    "county": "Kisumu County",
    "mainTown": "Kisumu",
    "tailgateCost": 11000,
    "depotPickupCost": 3000
  },
  "eldoret": {
    "id": "eldoret",
    "county": "Uasin Gishu County",
    "mainTown": "Eldoret",
    "tailgateCost": 10500,
    "depotPickupCost": 2800
  },
  "nyeri": {
    "id": "nyeri",
    "county": "Nyeri County",
    "mainTown": "Nyeri / Karatina",
    "tailgateCost": 7500,
    "depotPickupCost": 1800
  }
};

export const SERVER_SERVICE_FEES: Record<string, { id: string; name: string; cost: number }> = {
  commissioning: { id: "commissioning", name: "Certified Factory Commissioning & Floor Anchoring", cost: 18500 },
  training: { id: "training", name: "Operator Safety & Calibration Training Session", cost: 12000 },
  "annual-maintenance": { id: "annual-maintenance", name: "Annual Preventive Maintenance (PM) Contract", cost: 35000 },
};
