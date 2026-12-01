import { Product } from '../types/machinery';

import scissorLiftImg from '../assets/images/prod_scissor_lift_1795531310893.jpg';
import acRecoveryImg from '../assets/images/prod_ac_recovery_1795531311904.jpg';
import diagnosticScannerImg from '../assets/images/prod_diagnostic_scanner_1795531312490.jpg';
import dentPullerImg from '../assets/images/prod_dent_puller_1795531312756.jpg';
import batteryStarterImg from '../assets/images/prod_battery_starter_1795531313053.jpg';
import floorJackImg from '../assets/images/prod_floor_jack_1795531389536.jpg';
import transmissionJackImg from '../assets/images/prod_transmission_jack_1795531390209.jpg';
import engineCraneImg from '../assets/images/prod_engine_crane_1795531390519.jpg';
import mechanicToolsetImg from '../assets/images/prod_mechanic_toolset_1795531391393.jpg';
import arcWelderImg from '../assets/images/prod_arc_welder_1795531392081.jpg';
import migWelderImg from '../assets/images/prod_mig_welder_1795531392807.jpg';
import weldingGeneratorImg from '../assets/images/prod_welding_gen_1795531393083.jpg';
import metalLatheImg from '../assets/images/prod_metal_lathe_1795531394319.jpg';
import drillPressImg from '../assets/images/prod_drill_press_1795531478415.jpg';
import benchGrinderImg from '../assets/images/prod_bench_grinder_1795531478401.jpg';
import metalChopSawImg from '../assets/images/prod_metal_chopsaw_1795531479176.jpg';
import pipeBenderImg from '../assets/images/prod_pipe_bender_1795531479265.jpg';
import roadCutterImg from '../assets/images/prod_road_cutter_1795531481113.jpg';
import palletStackerImg from '../assets/images/prod_pallet_stacker_1795531482282.jpg';
import dieselForkliftImg from '../assets/images/prod_diesel_forklift_1795531482065.jpg';
import riggingHoistImg from '../assets/images/prod_rigging_hoist_1795531550429.jpg';
import hingeBorerImg from '../assets/images/prod_hinge_borer_1795531552449.jpg';
import widebeltSanderImg from '../assets/images/prod_widebelt_sander_1795531553403.jpg';
import comboWoodworkerImg from '../assets/images/prod_combo_woodworker_1795531554048.jpg';
import waterPumpImg from '../assets/images/prod_water_pump_1795531553975.jpg';
import silentCompressorImg from '../assets/images/kenyan_silent_compressor_1794998110381.jpg';
import rotaryHammerImg from '../assets/images/prod_rotary_hammer_1795531556008.jpg';
import oilDrainerImg from '../assets/images/prod_oil_drainer_1795531212605.jpg';
import greasePumpImg from '../assets/images/pneumatic_grease_pump_1792571650905.jpg';
import sprayBoothImg from '../assets/images/prod_spray_booth_1795531128923.jpg';
import toolboxCartImg from '../assets/images/prod_toolbox_cart_1795531215123.jpg';
import airCompressorImg from '../assets/images/prod_air_compressor_1795531214485.jpg';
import electricPressureWasherImg from '../assets/images/prod_electric_washer_clean.jpg';
import foamMachineImg from '../assets/images/prod_foam_machine_1795531212010.jpg';

import pdfTyreChangerFullArmImg from '../assets/images/pdf_tyre_changer_full_arm.jpg';
import pdfTruckTyreChangerImg from '../assets/images/pdf_truck_tyre_changer.jpg';
import pdfTruckVulcanizerImg from '../assets/images/pdf_truck_vulcanizer.jpg';
import pdfScissorLiftHighRiseImg from '../assets/images/pdf_scissor_lift_high_rise.jpg';
import pdfPitRackImg from '../assets/images/pdf_pit_rack.jpg';
import pdfSpringCompressorImg from '../assets/images/pdf_spring_compressor.jpg';
import pdfSafetyStandsImg from '../assets/images/pdf_safety_stands.jpg';
import pdfBatteryTesterImg from '../assets/images/pdf_battery_tester_dy3015c.jpg';
import pdfImpactWrenchImg from '../assets/images/pdf_impact_wrench.jpg';
import pdfHydraulicPress30tImg from '../assets/images/pdf_hydraulic_press_30t.jpg';
import pdfVacSingleMotorImg from '../assets/images/pdf_vac_single_motor.jpg';
import pdfMultifunctionWood16inImg from '../assets/images/pdf_multifunction_wood_16in.jpg';
import pdfWoodPlanerStandaloneImg from '../assets/images/pdf_wood_planer_standalone.jpg';
import pdfEdgeBanderMfImg from '../assets/images/pdf_edge_bander_mf.jpg';

export const EXPANDED_HAOSAIL_MACHINES: Product[] = [
  // ============================================================================
  // AUTO MAINTENANCE & GARAGE (+9 items -> 21 total)
  // ============================================================================

  // 42. Portable Mid-Rise Scissor Car Lift 3.5T (550,000)
  {
    id: 'hs-sl-435k',
    sku: 'HS-HSL350C-LFT',
    name: 'Hydraulic Mid-Rise Scissor Car Lift HaoSail HSL-350C (3.5-Ton)',
    subtitle: 'Mobile Electro-Hydraulic Dual-Cylinder Scissor Lift for Tyre, Brake & Body Bays',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'vehicle-lifts',
    subCategoryLabel: 'Vehicle Lifts (2P / 4P / Scissor)',
    price: 550000,
    originalPrice: 610000,
    rating: 4.9,
    reviewsCount: 22,
    inStock: true,
    stockCount: 5,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: scissorLiftImg,
    specs: {
      motor: '2.2 kW (3.0 HP) Electro-Hydraulic Power Pack',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '13.5 Amps',
      capacity: '3,500 kg Lifting Capacity · 1,000 mm Max Rise',
      footprint: '1,980 mm L x 1,760 mm W x 110 mm Min Height',
      weightLbs: 1180,
      warrantyYears: 3,
      rpm: '35-Second Full Rise / Pneumatic Lock Release',
      arborOrSpindle: 'Synchronized Dual Hydraulic Cylinders + Mechanical Safety Teeth',
    },
    description: 'Low-profile mobile scissor car lift built for fast tyre service, suspension work, and panel beating where overhead clearance or slab anchor space is limited. Rolls easily across concrete floors using the integrated caster dolly handle.',
    features: [
      'True 3,500 kg lifting capacity handles sedans, crossovers, and double-cab pickups',
      '110 mm ultra-low collapsed height accommodates low-slung passenger vehicles',
      'Automatic mechanical safety ratchet locks disengage pneumatically on descent',
      'Extendable drive-on approach ramps lock horizontally to extend platform length'
    ],
    includedItems: [
      'HaoSail HSL-350C Dual-Scissor Base Assembly',
      'Mobile Push-Button Control Console with 2.2 kW Hydraulic Unit',
      '4 Heavy-Duty Rubber Lift Spacer Blocks',
      'Mobile Dolly Wheel Kit for Bay Relocation'
    ]
  },

  // 43. Automatic Auto A/C Recovery & Recharging Machine (HaoSail X568 / AC-600) 350,000
  {
    id: 'hs-acr-365k',
    sku: 'HS-AC600-R134',
    name: 'Automatic Car A/C Refrigerant Recovery & Recharge Station HaoSail X568 / AC-600',
    subtitle: '4-Stage R134a Recovery, Deep Vacuum, Oil Injection & Electronic Scale Charging',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'ac-diagnostics',
    subCategoryLabel: 'A/C Service & Diagnostics',
    price: 350000,
    originalPrice: 390000,
    rating: 4.8,
    reviewsCount: 19,
    inStock: true,
    stockCount: 6,
    freightTier: 'freight-ltl',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: acRecoveryImg,
    specs: {
      motor: '3/8 HP Hermetic Compressor + Dual-Stage Vacuum Pump',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '5.5 Amps',
      capacity: '12 kg Internal Refrigerant Tank · 500 g/min Recovery',
      footprint: '560 mm W x 610 mm D x 1,040 mm H',
      weightLbs: 175,
      warrantyYears: 2,
      rpm: '60 L/min Deep Vacuum Pumping Speed',
      arborOrSpindle: 'Load-Cell Digital Scale (+/- 5g Charge Accuracy)',
    },
    description: 'Fully automatic automotive air conditioning service station engineered for Kenyan garages servicing R134a vehicle fleets. Automates refrigerant recovery, moisture separation, leak-testing vacuum hold, PAG oil dosing, and precision recharge.',
    features: [
      'Pre-loaded East African & Japanese/European vehicle refrigerant database',
      'High-accuracy electronic load-cell weighing avoids compressor overcharging',
      'Automated non-condensable gas purge and thermal printer service receipts',
      'Dual color-coded HP/LP glycerin gauges with heavy brass quick-couplers'
    ],
    includedItems: [
      'HaoSail AC-600 Main Console on Locking Casters',
      '3-Metre Red (High) & Blue (Low) SAE R134a Service Hoses',
      'Quick-Connect Brass Manifold Couplers',
      'Built-In Thermal Receipt Printer + 2 Paper Rolls'
    ]
  },

  // 44. Pro Bi-Directional Automotive Diagnostic Scanner
  {
    id: 'hs-obd-68k',
    sku: 'HS-OBD90-PRO',
    name: 'Pro Bi-Directional Automotive Diagnostic Scanner HaoSail HS-OBD90',
    subtitle: '8-Inch Workshop OBD2 Tablet with Full-System ECU Coding & 32 Service Resets',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'ac-diagnostics',
    subCategoryLabel: 'A/C Service & Diagnostics',
    price: 68000,
    originalPrice: 78000,
    rating: 4.9,
    reviewsCount: 34,
    inStock: true,
    stockCount: 15,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'cordless-18v',
    image: diagnosticScannerImg,
    specs: {
      motor: 'Quad-Core Diagnostic Processor · 6,000 mAh Battery',
      voltage: '12V / 24V Vehicle OBDII + USB-C Fast Charge',
      amperage: '1.5 Amps Charging Input',
      capacity: 'Covers 110+ Asian, European & Commercial Brands',
      footprint: '275 mm x 180 mm x 35 mm (Hard Carry Case)',
      weightLbs: 8,
      warrantyYears: 2,
      rpm: 'Real-Time Live Data Graphing (8-Channel PID Stream)',
      arborOrSpindle: 'Bi-Directional Active Tests + ECU Module Coding',
    },
    description: 'Ruggedized workshop OBD2 diagnostic tablet calibrated for popular Kenyan imports including Toyota, Nissan, Subaru, Mazda, Isuzu, Mercedes-Benz, and VW. Performs injector coding, DPF regeneration, ABS bleeding, and throttle adaptation.',
    features: [
      'Full-system scan covering Engine, Transmission, ABS, SRS Airbag, BCM, and Hybrid packs',
      'Bi-directional active component actuation tests pinpoint faulty solenoids fast',
      '32 hot service resets including oil light, EPB brake pad, SAS steering & injector coding',
      'Drop-resistant rubberized casing with foam-lined hard workshop carry trunk'
    ],
    includedItems: [
      'HS-OBD90 8-Inch Diagnostic Tablet',
      'Bluetooth VCI Dongle + Main OBDII 16-Pin Diagnostic Cable',
      'Legacy Toyota 22-Pin / Nissan 14-Pin / BMW 20-Pin Adapter Kit',
      '2 Years Free Software Updates + Padded Carrying Case'
    ]
  },

  // 45. Auto Body Sheet Metal Dent Puller & Spot Welder
  {
    id: 'hs-dp-85k',
    sku: 'HS-DP3500-SPT',
    name: 'Auto Body Dent Puller & Panel Spot Welder HaoSail DP-3500',
    subtitle: '3,500A Digital Collision Panel Repair System with Rolling Tool Trolley',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'collision-repair',
    subCategoryLabel: 'Collision Repair & Frame Pulling',
    price: 85000,
    originalPrice: 98000,
    rating: 4.8,
    reviewsCount: 21,
    inStock: true,
    stockCount: 9,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: dentPullerImg,
    specs: {
      motor: 'Copper-Core Resistance Spot Transformer (13 kVA Peak)',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '32 Amps Breakers Recommended',
      capacity: 'Max 3,500A Output · 0.6 – 1.5 mm Auto Sheet Steel',
      footprint: '620 mm L x 480 mm W x 960 mm H (with Cart)',
      weightLbs: 112,
      warrantyYears: 2,
      rpm: 'Micro-Stepped Weld Timer (0.01s – 0.99s)',
      arborOrSpindle: 'Dual Trigger Gun + Slide Hammer Stud Welder',
    },
    description: 'Compact collision body shop spot-welding dent puller mounted on a rolling steel trolley. Allows panel beaters to pull crumpled door skins, wheel arches, and quarter panels from the exterior without stripping interior trim.',
    features: [
      '7 preset welding modes for triangle washers, wave wire, OT rings, carbon shrinking, and studs',
      'Microprocessor current stabilizer minimizes heat distortion on modern thin body panels',
      'Quick-release pure copper earth clamp ensures crisp spot contact',
      'All-in-one rolling workshop cart stores pull hammers and consumables neatly below'
    ],
    includedItems: [
      'HaoSail DP-3500 Welder Unit + Rolling Shop Trolley',
      'Heavy-Duty Spot Gun with Ergonomic Slide Hammer',
      'Multi-Hook Pulling Claw & Carbon Shrinking Rods',
      'Starter Box of Triangle Pull Washers, Wave Wires & Studs'
    ]
  },

  // 46. Heavy-Duty 12V/24V Battery Charger & Boost Starter 50,000
  {
    id: 'hs-bc-24k',
    sku: 'HS-BC600-STR',
    name: 'Commercial 12V/24V Battery Charger & Boost Starter HaoSail BC-600',
    subtitle: 'Wheeled Workshop Copper-Transformer Charger with 600A Cranking Boost',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'lubrication',
    subCategoryLabel: 'Garage Power & Maintenance',
    price: 50000,
    originalPrice: 58000,
    rating: 4.7,
    reviewsCount: 44,
    inStock: true,
    stockCount: 18,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: batteryStarterImg,
    specs: {
      motor: 'Heavy Copper-Wound Step-Down Rectifier Transformer',
      voltage: '230V Input / 12V & 24V Switchable Output',
      amperage: '90A Fast Charge / 600A Engine Start Boost',
      capacity: 'Supports 40Ah – 900Ah Lead-Acid & Truck Batteries',
      footprint: '340 mm x 290 mm x 640 mm',
      weightLbs: 54,
      warrantyYears: 2,
      rpm: 'Analog Ammeter + Multi-Stage Current Selector',
      arborOrSpindle: 'Overload Thermal Breaker & Reverse Polarity Fuse',
    },
    description: 'High-amperage mobile garage battery charger and engine jump-starter built for service bays, bus depots, and fleet yards. Starts dead 12V petrol cars and 24V diesel trucks directly off mains shop power.',
    features: [
      'Dual 12V and 24V output selector covers passenger cars, tractors, and commercial lorries',
      '600A instant cranking assist revives drained diesel starters in seconds',
      'Oversized insulated brass alligator clamps on heavy 25mm² copper leads',
      'Steel-housing wheeled trolley with rugged rubber tires for outdoor yard mobility'
    ],
    includedItems: [
      'HaoSail BC-600 Charger/Starter Unit',
      '2.5m Positive & Negative Heavy Copper Clamp Cables',
      'Integrated Transport Handle & Rear Rubber Wheels',
      'Spare Overload Blade Fuses'
    ]
  },

  // 47. Dual-Pump Low-Profile Hydraulic Floor Jack 4.0T
  {
    id: 'hs-fj-28k',
    sku: 'HS-FJ4000-LP',
    name: 'Dual-Pump Low-Profile Hydraulic Floor Jack HaoSail FJ-4000 (4.0-Ton)',
    subtitle: 'Quick-Lift Twin-Piston Commercial Trolley Jack with 75–505 mm Lift Range',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 28000,
    originalPrice: 33000,
    rating: 4.9,
    reviewsCount: 57,
    inStock: true,
    stockCount: 24,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'all',
    image: floorJackImg,
    specs: {
      motor: 'Dual-Piston Quick-Lift Hydraulic Pump Assembly',
      voltage: 'Manual Hydraulic Pump (No Power Required)',
      amperage: 'N/A',
      capacity: '4,000 kg (4.0-Ton) Rated Load Capacity',
      footprint: '745 mm L x 355 mm W · Lift: 75 mm to 505 mm',
      weightLbs: 96,
      warrantyYears: 2,
      rpm: '5-Stroke Full Unloaded Saddle Rise',
      arborOrSpindle: 'Universal-Joint Release Valve + Forged Steel Casters',
    },
    description: 'Heavy-duty 4-tonne dual-pump service trolley jack designed for fast-turnaround Kenyan tyre centers and Land Cruiser / SUV suspension bays. Reaches under 75 mm low bumpers and lifts up to 505 mm in half the strokes of a single-pump jack.',
    features: [
      'Twin hydraulic pistons raise the lift arm to vehicle chassis contact in 3–5 pumps',
      'Wide steel chassis frame and oversized front rollers prevent floor sinking',
      'Foam-bumpered knurled handle protects customer vehicle fenders from scratches',
      'Internal bypass valve prevents hydraulic ram over-travel under load'
    ],
    includedItems: [
      'HaoSail FJ-4000 4-Ton Trolley Jack Chassis',
      '2-Piece Knurled Steel Pump Handle with Protective Foam Sleeve',
      'Replaceable Slotted Rubber Saddle Pad'
    ]
  },

  // 48. Telescopic Hydraulic Transmission Jack 0.6T
  {
    id: 'hs-tj-52k',
    sku: 'HS-TJ600-TEL',
    name: 'Telescopic Hydraulic Transmission Jack HaoSail TJ-600 (0.6-Ton)',
    subtitle: '2-Stage Under-Hoist Foot-Operated Gearbox & Differential Jack (860–1,800 mm)',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 52000,
    originalPrice: 60000,
    rating: 4.8,
    reviewsCount: 28,
    inStock: true,
    stockCount: 11,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: transmissionJackImg,
    specs: {
      motor: 'Dual-Stage Chrome-Plated Telescopic Hydraulic Ram',
      voltage: 'Foot-Pedal Hydraulic (No Power Required)',
      amperage: 'N/A',
      capacity: '600 kg (0.6-Ton) Safe Working Load',
      footprint: '600 mm x 600 mm Wide Base · Height: 860–1,800 mm',
      weightLbs: 118,
      warrantyYears: 2,
      rpm: 'Spring-Loaded Dead-Man Slow Descent Knob',
      arborOrSpindle: '4-Way Tilting Saddle with Heavy Safety Restraint Chain',
    },
    description: 'Two-stage vertical telescopic transmission jack engineered for safely removing and installing gearboxes, transfer cases, and differentials underneath a 2-post or 4-post car lift.',
    features: [
      'Hands-free foot-operated pump pedal lets mechanics align bellhousings with both hands',
      '4-way micro-adjustable saddle pitch and roll knobs ensure effortless bolt alignment',
      'Extra-wide 4-leg steel base with heavy 360° swivel casters guarantees under-hoist stability',
      'Integrated heavy steel retention chain locks transmissions securely onto the saddle'
    ],
    includedItems: [
      'HaoSail TJ-600 Telescopic Cylinder Column & Base',
      '4-Way Tiltable Gearbox Saddle with Safety Chain',
      '4 Heavy-Duty Swivel Casters with Hardware'
    ]
  },

  // 49. Folding Hydraulic Workshop Engine Crane 3.0T
  {
    id: 'hs-ec-56k',
    sku: 'HS-EC3000-FLD',
    name: 'Folding Hydraulic Workshop Engine Crane HaoSail EC-3000 (3.0-Ton)',
    subtitle: 'Heavy-Duty 4-Position Telescopic Boom Engine Hoist on 6 Swivel Casters',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 56000,
    originalPrice: 65000,
    rating: 4.9,
    reviewsCount: 31,
    inStock: true,
    stockCount: 10,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: engineCraneImg,
    specs: {
      motor: '8-Ton Long-Ram Dual-Action Hydraulic Cylinder',
      voltage: 'Manual Hydraulic Pump (No Power Required)',
      amperage: 'N/A',
      capacity: '3,000 kg Max · 4 Boom Stops (3T / 2T / 1T / 0.75T)',
      footprint: '1,720 mm L x 1,040 mm W · Max Hook Height: 2,380 mm',
      weightLbs: 215,
      warrantyYears: 3,
      rpm: 'Foldable Outrigger Legs for Compact Bay Storage',
      arborOrSpindle: 'Forged Swivel Safety Hook + 6 Heavy Steel Casters',
    },
    description: 'Commercial-grade 3-tonne folding engine crane built to extract heavy SUV diesel engines, gearbox assemblies, and small industrial blocks cleanly from vehicle engine bays.',
    features: [
      '4-position reinforced square-tube boom adjusts reach from 3.0T close-in to 0.75T full reach',
      'Outrigger legs fold upright in seconds to save shop floor space between jobs',
      'Six 360-degree heavy steel casters track smoothly even under full engine load',
      'Slow-release pressure valve provides hairline lowering accuracy during engine mount alignment'
    ],
    includedItems: [
      'HaoSail EC-3000 Folding Steel Crane Frame',
      '8-Ton Heavy-Duty Hydraulic Long Ram',
      'Forged Grade-80 Chain & Swivel Latch Hook'
    ]
  },

  // 50. 186-Piece Cr-V Master Mechanic Tool Set
  {
    id: 'hs-mts-29k',
    sku: 'HS-MTS186-CRV',
    name: '186-Piece Master Mechanic Rolling Tool Case HaoSail MTS-186',
    subtitle: 'Heat-Treated Chrome Vanadium Sockets, Ratchets, Spanners & Pliers in Aluminum Case',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'workshop-storage',
    subCategoryLabel: 'Tool Storage & Cabinets',
    price: 29000,
    originalPrice: 35000,
    rating: 4.8,
    reviewsCount: 62,
    inStock: true,
    stockCount: 30,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: mechanicToolsetImg,
    specs: {
      motor: 'Forged Chrome-Vanadium (Cr-V) Alloy Hand Tools',
      voltage: 'Manual Service Tooling',
      amperage: 'N/A',
      capacity: '186 Pieces across 4 Organized EVA/Molded Trays',
      footprint: '520 mm L x 370 mm W x 230 mm H (Telescopic Trolley)',
      weightLbs: 34,
      warrantyYears: 5,
      rpm: '72-Tooth Reversible Quick-Release Ratchets (1/4" & 1/2")',
      arborOrSpindle: 'Satin-Chrome Anti-Corrosion Metric Sizing (8–32mm)',
    },
    description: 'Complete field-service and workshop mechanic assortment housed in an aluminum-cornered locking trolley case with telescopic pull handle. Pairs cleanly as the full tool loadout for mobile mechanics or HaoSail TC-7D workshop cabinets.',
    features: [
      'Includes 1/4" & 1/2" drive metric sockets, spark plug sockets, extensions, and U-joints',
      'Full set of ratcheting combination ring/open-end spanners, pliers, insulated screwdrivers, and crimpers',
      '4-tier lift-out trays keep every wrench visible so missing tools are spotted immediately',
      'Telescopic luggage handle and smooth-roll wheels simplify roadside rescue calls'
    ],
    includedItems: [
      'Aluminum Lockable Rolling Tool Case with Key Lock',
      '4 Complete Tool Trays (186 Pieces Total)'
    ]
  },

  // ============================================================================
  // WELDING & METALWORKING (NEW DIVISION — 8 items)
  // ============================================================================

  // 51. IGBT Inverter Arc Welder 315A (ZX7-315)
  {
    id: 'hs-zx-24k',
    sku: 'HS-ZX7315-ARC',
    name: 'Industrial IGBT Inverter Arc Welder HaoSail ZX7-315 (315A)',
    subtitle: 'Heavy-Duty MMA Stick Welder with Digital Amp Display, Arc-Force & Anti-Stick',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'welders',
    subCategoryLabel: 'Arc, MIG & Engine Welders',
    price: 24000,
    originalPrice: 29500,
    rating: 4.9,
    reviewsCount: 68,
    inStock: true,
    stockCount: 25,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: arcWelderImg,
    specs: {
      motor: 'Dual-Module IGBT High-Frequency Inverter Core',
      voltage: '230V / 1-Phase (or Wide 220V–380V Auto-Sense) / 50Hz',
      amperage: '20 – 315 Amps Continuous MMA Output (60% Duty Cycle)',
      capacity: 'Runs 2.5 mm, 3.2 mm & 4.0 mm Welding Rods Continuously',
      footprint: '430 mm L x 205 mm W x 315 mm H',
      weightLbs: 28,
      warrantyYears: 2,
      rpm: 'Hot-Start Ignition + Adjustable Arc Force Dial',
      arborOrSpindle: 'DINSE 35-50 Heavy Quick-Twist Copper Output Terminals',
    },
    description: 'Contractor-grade 315-amp IGBT inverter MMA arc welder built for structural steel gates, window grills, truck bodies, and site fabrication across Kenya. Burns 3.2 mm (G10) and 4.0 mm (G8) rods effortlessly with smooth arc stability.',
    features: [
      'True IGBT inverter technology handles rural voltage drops without tripping breakers',
      'Dedicated Hot-Start and Arc-Force potentiometers prevent electrode sticking on thick steel',
      'Dual high-velocity cooling fans protect internal copper windings during all-day site fabrication',
      'LED digital amperage readout allows accurate current setting for thin sheet or I-beams'
    ],
    includedItems: [
      'HaoSail ZX7-315 Inverter Welder Unit',
      '3m Heavy Copper Electrode Holder Cable + 2m Earth Clamp Lead',
      'Chipping Hammer, Wire Brush & Handheld Welding Shield'
    ]
  },

  // 52. CO2 / MIG-300 Semi-Automatic Industrial Welder
  {
    id: 'hs-mig-125k',
    sku: 'HS-NBC300-MIG',
    name: 'CO2 / MIG-300 Semi-Automatic Industrial Welder HaoSail NBC-300',
    subtitle: 'Separated Wire-Feeder Wheeled MIG/MAG & MMA Fabrication Plant (0.8–1.2 mm Wire)',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'welders',
    subCategoryLabel: 'Arc, MIG & Engine Welders',
    price: 125000,
    originalPrice: 145000,
    rating: 4.9,
    reviewsCount: 23,
    inStock: true,
    stockCount: 7,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: migWelderImg,
    specs: {
      motor: '3-Phase IGBT Industrial Inverter Rectifier (12.6 kVA)',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '50 – 300 Amps MIG Output (80% Industrial Duty Cycle)',
      capacity: '0.8 / 1.0 / 1.2 mm Solid & Flux-Cored Wire (Up to 20 kg Spool)',
      footprint: '680 mm L x 340 mm W x 920 mm H (with Cylinder Rack)',
      weightLbs: 115,
      warrantyYears: 3,
      rpm: '2.5 – 18 m/min Variable Dual-Roller Wire Feed Speed',
      arborOrSpindle: 'Euro-Connector MB36 MIG Torch + Separated Feeder Cart',
    },
    description: 'High-duty industrial CO2/MIG shield welding system engineered for steel furniture factories, trailer builders, and commercial body shops. Features a detached portable wire-feeder unit so operators can weld up to 5 metres away from the power cabinet.',
    features: [
      'Detached 20 kg wire-feeder trolley extends working radius across long steel trailers',
      'Dual-drive knurled feed rollers eliminate wire bird-nesting on 1.0 mm and 1.2 mm steel wire',
      'Integrated rear cylinder rack with safety chain secures full-size CO2/Argon gas bottles',
      'Switches between continuous MIG seam welding and heavy MMA stick welding'
    ],
    includedItems: [
      'HaoSail NBC-300 Power Source on Wheeled Gas-Cylinder Cart',
      'Separated Industrial Wire Feeder Unit with 5m Control Umbilical',
      '3m MB36 Euro-Style MIG Torch + Heated 36V CO2 Gas Regulator',
      'Heavy-Duty 300A Earth Clamp Lead'
    ]
  },

  // 53. Diesel Welding Generator 220A / 6.5 kVA
  {
    id: 'hs-dwg-155k',
    sku: 'HS-DGW220-ARC',
    name: 'Diesel Engine Welding Generator Set HaoSail DGW-220 (220A / 6.5 kVA)',
    subtitle: '2-in-1 Electric-Start Field Arc Welder & Auxiliary AC Site Generator',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'welders',
    subCategoryLabel: 'Arc, MIG & Engine Welders',
    price: 155000,
    originalPrice: 178000,
    rating: 4.8,
    reviewsCount: 18,
    inStock: true,
    stockCount: 5,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: weldingGeneratorImg,
    specs: {
      motor: '12 HP Single-Cylinder 4-Stroke Air-Cooled Diesel Engine',
      voltage: '230V AC Auxiliary (5.0 kW) + 50–220A DC Welding Terminal',
      amperage: '220A Max Welding Current / 22A Auxiliary AC @ 230V',
      capacity: 'Runs up to 4.0 mm Welding Rods + Angle Grinders Off-Grid',
      footprint: '780 mm L x 540 mm W x 660 mm H',
      weightLbs: 265,
      warrantyYears: 2,
      rpm: '3,000 RPM Key-Start with Automatic Low-Oil Shutdown',
      arborOrSpindle: 'Brushless Copper-Wound Dual Welding/AC Alternator',
    },
    description: 'Remote-site diesel welder-generator built for fencing, bridge fabrication, pipeline repairs, and borehole steelwork where mains grid power is absent. Delivers smooth DC welding output alongside 230V power for chop saws and angle grinders.',
    features: [
      'Dual-purpose alternator welds structural steel and powers site grinders simultaneously',
      'Key-turn 12V electric starter makes cold-morning ignition effortless',
      'Heavy tubular steel roll cage with 4 puncture-proof wheels handles rough Kenyan sites',
      'Rotary stepped amperage control ensures consistent penetration across 2.5–4.0 mm rods'
    ],
    includedItems: [
      'HaoSail DGW-220 Diesel Welder Generator Unit',
      '12V Starting Battery & Wheel/Handle Kit',
      'Industrial Welding Cable Plugs & Maintenance Toolkit'
    ]
  },

  // 54. Precision Geared-Head Metal Lathe
  {
    id: 'hs-ml-485k',
    sku: 'HS-CQ6236-LTH',
    name: 'Precision Geared-Head Horizontal Metal Lathe HaoSail CQ-6236',
    subtitle: '14" x 40" Induction-Hardened Bed Turning, Boring & Metric/Imperial Threading Lathe',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'lathes-drilling',
    subCategoryLabel: 'Metal Lathes & Drill Presses',
    price: 485000,
    originalPrice: 545000,
    rating: 4.9,
    reviewsCount: 14,
    inStock: true,
    stockCount: 3,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: metalLatheImg,
    specs: {
      motor: '2.2 kW (3.0 HP) Oil-Bath Geared Headstock Drive',
      voltage: '400V / 3-Phase / 50Hz (230V Single-Phase option available)',
      amperage: '5.8 Amps',
      capacity: '360 mm Swing Over Bed · 1,000 mm Between Centers · 52 mm Bore',
      footprint: '1,920 mm L x 760 mm W x 1,280 mm H',
      weightLbs: 1380,
      warrantyYears: 3,
      rpm: '70 – 2,000 RPM (12-Speed All-Geared Headstock)',
      arborOrSpindle: 'D1-4 Camlock 200 mm 3-Jaw Chuck + Coolant Pump',
    },
    description: 'Workshop precision geared-head engine lathe designed for engineering machine shops in Industrial Area, Mombasa, and Eldoret. Turns heavy hydraulic piston rods, brake drums, industrial bushings, and cuts full metric & imperial screw threads.',
    features: [
      'Ultrasonic-hardened and precision-ground cast-iron V-bedways resist long-term wear',
      '52 mm oversized spindle bore allows long shaft stock to pass through the chuck',
      'Removable gap bed increases swing capacity to 500 mm for flywheel and drum skimming',
      'Integrated flood coolant system, foot brake pedal, and halogen work lamp included'
    ],
    includedItems: [
      'HaoSail CQ-6236 Lathe on Heavy Cast-Iron Pedestal Stand',
      '200 mm 3-Jaw Self-Centering Chuck & 250 mm 4-Jaw Independent Chuck',
      'Steady Rest, Follow Rest, Live Center & Faceplate',
      'Flood Coolant Pump, Chip Tray & Metric/Imperial Change Gears'
    ]
  },

  // 55. Heavy-Duty 16mm Electric Bench Drill Press
  {
    id: 'hs-dp-42k',
    sku: 'HS-Z4116-DRL',
    name: 'Heavy-Duty 16mm Cast-Iron Bench Drill Press HaoSail Z4116',
    subtitle: '12-Speed Precision Steel & Cast-Iron Column Drilling Machine with Tilting Table',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'lathes-drilling',
    subCategoryLabel: 'Metal Lathes & Drill Presses',
    price: 42000,
    originalPrice: 49000,
    rating: 4.8,
    reviewsCount: 39,
    inStock: true,
    stockCount: 14,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: drillPressImg,
    specs: {
      motor: '750W (1.0 HP) Copper-Wound Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '3.6 Amps',
      capacity: '16 mm Max Chuck Capacity · 85 mm Quill Travel',
      footprint: '620 mm D x 340 mm W x 1,040 mm H',
      weightLbs: 118,
      warrantyYears: 2,
      rpm: '180 – 2,770 RPM (12-Speed Step-Pulley Transmission)',
      arborOrSpindle: 'MT2 Spindle Taper with Heavy Keyed 16 mm Chuck',
    },
    description: 'Rigid cast-iron workshop pillar/bench drill press for repetitive hole boring through steel flat bar, RHS box section, and aluminum castings without bit chatter or deflection.',
    features: [
      '12 spindle speeds down to 180 RPM prevent overheating large hole saws in mild steel',
      'Rack-and-pinion crank table tilts 45° left and right for angled bracket fabrication',
      'Precision adjustable depth stop collar guarantees uniform blind-hole boring',
      'Magnetic NVR safety switch and hinged flip-up chuck guard protect operators'
    ],
    includedItems: [
      'HaoSail Z4116 Bench Drill Press Unit',
      '16 mm Keyed Drill Chuck & MT2 Taper Arbor',
      '4-Inch Cast Iron Drill Vise'
    ]
  },

  // 56. 8-Inch Industrial Electric Bench Grinder
  {
    id: 'hs-bg-13k',
    sku: 'HS-MD200-GRN',
    name: '8-Inch Heavy-Duty Electric Bench Grinder HaoSail MD-200',
    subtitle: '750W Dual-Wheel Cast Housing Grinder for Weld Prep, Chisel & Drill Bit Sharpening',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'cutting-bending',
    subCategoryLabel: 'Grinders, Chop Saws & Benders',
    price: 13500,
    originalPrice: 16500,
    rating: 4.7,
    reviewsCount: 47,
    inStock: true,
    stockCount: 28,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: benchGrinderImg,
    specs: {
      motor: '750W Pure Copper Low-Vibration Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '3.4 Amps',
      capacity: '200 mm (8") x 25 mm Dual Abrasive Wheels (36 & 60 Grit)',
      footprint: '440 mm L x 260 mm W x 290 mm H',
      weightLbs: 36,
      warrantyYears: 2,
      rpm: '2,950 RPM True No-Load Grinding Speed',
      arborOrSpindle: 'Sealed Ball Bearings + Cast Steel Wheel Guards',
    },
    description: 'Smooth-running 8-inch cast-body industrial bench grinder for shaping HSS lathe tool bits, sharpening masonry chisels, and deburring laser-cut steel gussets.',
    features: [
      'Pure copper motor delivers steady torque without stalling under heavy steel pressing',
      'Supplied with coarse 36-grit wheel for fast stock removal and fine 60-grit finishing wheel',
      'Dual adjustable spark deflectors and transparent polycarbonate eye shields',
      'Weighted cast base with bolt-down mounting lugs reduces bench vibration'
    ],
    includedItems: [
      'HaoSail MD-200 8-Inch Bench Grinder',
      '36-Grit & 60-Grit 200mm Grinding Wheels Pre-Installed',
      '2 Adjustable Tool Rests & Polycarbonate Safety Shields'
    ]
  },

  // 57. 14-Inch Heavy-Duty Metal Cut-Off Chop Saw
  {
    id: 'hs-mc-19k',
    sku: 'HS-J3G355-SAW',
    name: '14-Inch Industrial Metal Cut-Off Chop Saw HaoSail J3G-355',
    subtitle: '2,400W High-Torque Steel Profile Cutter with Quick-Lock Miter Vise',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'cutting-bending',
    subCategoryLabel: 'Grinders, Chop Saws & Benders',
    price: 19500,
    originalPrice: 24000,
    rating: 4.8,
    reviewsCount: 53,
    inStock: true,
    stockCount: 22,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: metalChopSawImg,
    specs: {
      motor: '2,400W Heavy-Duty Armature Universal Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '10.8 Amps',
      capacity: '355 mm (14") Wheel · Cuts 120 mm Pipe & 130x110 mm RHS',
      footprint: '560 mm L x 320 mm W x 410 mm H',
      weightLbs: 42,
      warrantyYears: 2,
      rpm: '3,900 RPM High-Velocity Abrasive Speed',
      arborOrSpindle: '25.4 mm Spindle Lock + 0°–45° Swivel Vise',
    },
    description: 'High-wattage 14-inch steel profile chop saw built for Kenyan gate fabricators, roofing truss contractors, and shelving workshops cutting rebar, angle iron, and rectangular hollow sections all day.',
    features: [
      '2,400W pure copper motor slices thick angle iron and 3 mm RHS steel cleanly without bogging',
      'Quick-release sliding acme vise thread clamps and releases stock twice as fast',
      '45-degree adjustable miter fence cuts square mitered corners for steel doors and frames',
      'Wrap-around heavy steel spark guard channels debris safely downward'
    ],
    includedItems: [
      'HaoSail J3G-355 14" Cut-Off Saw',
      '2 x 355 mm Reinforced Abrasive Cut-Off Discs',
      'Spindle Hex Wrench'
    ]
  },

  // 58. Hydraulic Manual Pipe & Tube Bender 16-Ton
  {
    id: 'hs-pb-28k',
    sku: 'HS-SWG3-BND',
    name: 'Hydraulic Steel Pipe & Tube Bender HaoSail SWG-3 (16-Ton)',
    subtitle: 'Heavy Tripod Bending Press with 6 Cast-Iron Dies (1/2" to 3" Pipe)',
    category: 'welding-metalworking',
    categoryLabel: 'Welding & Metalworking',
    subCategory: 'cutting-bending',
    subCategoryLabel: 'Grinders, Chop Saws & Benders',
    price: 28000,
    originalPrice: 34000,
    rating: 4.8,
    reviewsCount: 25,
    inStock: true,
    stockCount: 12,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pipeBenderImg,
    specs: {
      motor: '16-Ton Self-Contained Hydraulic Bending Ram',
      voltage: 'Manual Hydraulic Pump (No Power Required)',
      amperage: 'N/A',
      capacity: '1/2", 3/4", 1", 1-1/4", 1-1/2", 2" & 2-1/2"/3" Pipe (Up to 90°)',
      footprint: '720 mm x 580 mm x 1,100 mm (Mounted on Tripod)',
      weightLbs: 145,
      warrantyYears: 3,
      rpm: '280 mm Piston Stroke Length',
      arborOrSpindle: 'Spheroidal Graphite Cast-Iron Bending Dies',
    },
    description: '16-tonne hydraulic pipe bending system on an elevated folding tripod stand. Essential for fabrication of greenhouse arches, bullbars, handrails, heavy scaffolding, and industrial steel piping without kinking.',
    features: [
      'Produces crisp, kink-free cold bends up to 90 degrees in schedule 40 galvanized & black pipe',
      'Complete set of precision cast-iron formers eliminates expensive pre-bent weld elbows',
      'Swinging top plate locks with heavy steel pins for rapid vertical pipe drop-in',
      'Detachable 3-leg steel tripod sets pipe work at comfortable waist height'
    ],
    includedItems: [
      'HaoSail SWG-3 16-Ton Hydraulic Jack & Bending Frame',
      '6 Cast-Iron Pipe Dies (1/2" through 3")',
      'Detachable Heavy Steel Tripod Base'
    ]
  },

  // ============================================================================
  // CONSTRUCTION & CONCRETE (+1 item -> 8 total)
  // ============================================================================

  // 59. Walk-Behind Concrete & Asphalt Road Cutter 18"
  {
    id: 'hs-rc-145k',
    sku: 'HS-HQ450-CUT',
    name: 'Walk-Behind Concrete & Asphalt Road Cutter HaoSail HQ-450 (18")',
    subtitle: '13 HP Gasoline Pavement Floor Saw with 170 mm Depth & 35L Dust-Suppression Tank',
    category: 'construction-concrete',
    categoryLabel: 'Construction & Concrete',
    subCategory: 'concrete-cutting',
    subCategoryLabel: 'Road & Concrete Saws',
    price: 145000,
    originalPrice: 168000,
    rating: 4.9,
    reviewsCount: 27,
    inStock: true,
    stockCount: 8,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'all',
    image: roadCutterImg,
    specs: {
      motor: '13 HP (390 cc) OHV Commercial Gasoline Engine',
      voltage: 'Petrol Engine / Recoil Start (No Power Required)',
      amperage: 'N/A',
      capacity: '450 mm (18") Blade · Max Cutting Depth: 170 mm · 35L Water Tank',
      footprint: '1,180 mm L x 560 mm W x 980 mm H',
      weightLbs: 285,
      warrantyYears: 2,
      rpm: '3,600 RPM Blade Shaft Speed with Dual Belt Drive',
      arborOrSpindle: 'Screw-Crank Depth Control + Front Fold-Down Guide Wheel',
    },
    description: 'Heavy-gauge steel frame walk-behind floor and road cutter engineered for Kenya road contractors, fiber-optic trenching crews, and warehouse slab expansion joint cutting.',
    features: [
      'High-torque 13 HP 390 cc gasoline engine maintains blade speed in cured reinforced concrete',
      '35-litre removable poly water tank feeds dual spray nozzles to cool the diamond blade and suppress dust',
      'Precision hand-wheel depth crank lowers the blade smoothly to exact expansion-joint specs',
      'Front flip-down pointer rod tracks chalk lines cleanly for dead-straight trench cuts'
    ],
    includedItems: [
      'HaoSail HQ-450 Walk-Behind Saw Chassis',
      '18" (450 mm) Laser-Welded Diamond Concrete/Asphalt Blade',
      '35-Litre Detachable Water Tank with Brass Valve',
      'Spark Plug Wrench & Lifting Bail Hook'
    ]
  },

  // ============================================================================
  // WOODWORKING MACHINERY (+3 items -> 15 total)
  // ============================================================================

  // 60. Multi-Spindle Cabinet Hinge Boring Machine
  {
    id: 'hs-hb-145k',
    sku: 'HS-HB21-BOR',
    name: 'Cabinet Hinge & Multi-Spindle Boring Machine HaoSail HB-21',
    subtitle: 'Vertical Precision Cabinet Cup-Hinge & Dowel Drilling Station with Pneumatic Clamps',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'mortising-drilling',
    subCategoryLabel: 'Drilling & Mortising',
    price: 145000,
    originalPrice: 165000,
    rating: 4.8,
    reviewsCount: 17,
    inStock: true,
    stockCount: 5,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: hingeBorerImg,
    specs: {
      motor: '1.5 kW (2.0 HP) Heavy Vertical Boring Motor',
      voltage: '230V / 1-Phase / 50Hz (Air Assist: 6–8 Bar)',
      amperage: '7.2 Amps',
      capacity: '35 mm Cup Hinge + Twin 2.5/8 mm Pilot Bits (32 mm Pitch)',
      footprint: '860 mm L x 740 mm W x 1,450 mm H',
      weightLbs: 260,
      dustPortSize: '4" Chip Vacuum Nozzle Collar',
      warrantyYears: 3,
      rpm: '2,800 RPM Clean Tear-Free Carbide Boring',
      arborOrSpindle: 'Foot-Pedal Pneumatic Workpiece Hold-Down + Depth Stop',
    },
    description: 'Dedicated European concealed cabinet hinge boring machine for modular kitchen and wardrobe makers. Drills the 35 mm cup pocket and matching mounting screw holes in MDF, chipboard, and hardwood doors in a single pedal press.',
    features: [
      'Pneumatic foot pedal clamps the board, feeds the drill head, and retracts automatically',
      'Micrometric aluminum back fence with flip-over panel stops ensures repeatable door registration',
      'Standard 32 mm industry spacing accepts concealed Blum/Hettich-pattern hardware',
      'Includes high-precision 35 mm carbide-tipped cup bit and matching pilot drills'
    ],
    includedItems: [
      'HaoSail HB-21 Hinge Boring Machine & Cast Pedestal',
      'Dual Aluminum Side Extensions with Flip Stops',
      '35 mm Carbide Cup Bit + Pilot Drills Installed'
    ]
  },

  // 61. Wide-Belt Timber Sanding Machine
  {
    id: 'hs-ws-580k',
    sku: 'HS-WB630-SND',
    name: 'Industrial Wide-Belt Wood Calibrating Sander HaoSail WB-630',
    subtitle: '25-Inch Dual-Head Conveyor Abrasive Calibrator & Finish Sander for Doors & Panels',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'planers-thicknessers',
    subCategoryLabel: 'Planers & Wide-Belt Sanders',
    price: 580000,
    originalPrice: 645000,
    rating: 4.9,
    reviewsCount: 11,
    inStock: true,
    stockCount: 2,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: widebeltSanderImg,
    specs: {
      motor: '11.0 kW Main Sanding + 1.5 kW Variable Conveyor Feed',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '24.5 Amps',
      capacity: 'Max Sanding Width: 630 mm (25") · Thickness: 3–110 mm',
      footprint: '1,650 mm L x 1,180 mm W x 1,920 mm H',
      weightLbs: 1980,
      dustPortSize: 'Dual 150 mm (6") Overhead Dust Hood Ports',
      warrantyYears: 3,
      rpm: '18 m/s Abrasive Belt Surface Speed · 4–16 m/min Feed',
      arborOrSpindle: 'Dual Combination Roller + Micro-Finish Platen Head',
    },
    description: 'Heavy-duty conveyor-fed wide-belt wood thicknessing and calibrating sander for commercial solid-wood door makers and architectural joinery plants. Delivers ultra-flat glued tabletops, cabinet doors, and Mahogany/Mvule frames in minutes instead of hours of hand sanding.',
    features: [
      'First steel contact drum calibrates glued panel thickness; second rubber roller & pad fine-finishes',
      'Digital motorized bed elevation control accurate to 0.1 mm saves setup time',
      'Photo-electric optical belt oscillation keeps abrasive belts centered safely',
      'Automatic disc braking stops the main drum instantly on emergency or air pressure loss'
    ],
    includedItems: [
      'HaoSail WB-630 Wide-Belt Sanding Machine',
      'Infeed & Outfeed Heavy Roller Extension Tables',
      '2 x 650 x 1900 mm Cloth Sanding Belts (80 & 150 Grit)'
    ]
  },

  // 62. Full 5-in-1 Multi-Function Combination Woodworking Machine 180,000
  {
    id: 'hs-cw-130k',
    sku: 'HS-ML393-5IN1',
    name: '5-in-1 Multi-Function Combination Woodworking Machine HaoSail ML-393',
    subtitle: 'Compact Cast-Iron Joinery Center: Planer, Thicknesser, Table Saw, Shaper & Mortiser',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'cnc-shaping',
    subCategoryLabel: 'Combo Machines & Shapers',
    price: 180000,
    originalPrice: 205000,
    rating: 4.8,
    reviewsCount: 36,
    inStock: true,
    stockCount: 9,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: comboWoodworkerImg,
    specs: {
      motor: '3.0 kW (4.0 HP) Single-Phase Heavy Copper Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '13.8 Amps',
      capacity: '310 mm Planer Width · 120 mm Thickness · 250 mm Saw Blade',
      footprint: '1,360 mm L x 1,240 mm W x 940 mm H',
      weightLbs: 485,
      dustPortSize: '100 mm Under-Table Shavings Chute',
      warrantyYears: 3,
      rpm: '3,500 RPM Cutterhead / 4,000 RPM Circular Saw',
      arborOrSpindle: '3-Knife HSS Cutterblock + Side Slot Mortising Chuck',
    },
    description: 'Space-saving 5-in-1 cast-iron universal woodworking machine built for startup furniture workshops and rural fundi joineries. Combines surface planing, thicknessing, ripping, tenon profiling, and slot mortising on one heavy footprint.',
    features: [
      'Performs five essential joinery operations on standard single-phase 230V workshop wiring',
      'Machined cast-iron planer and saw tables stay flat across heavy hardwood timbers',
      'Side sliding mortising table accepts drill bits up to 16 mm for fast bed and door tenons',
      'Independent V-belt drive selector shifts cleanly between planer, saw, and mortiser'
    ],
    includedItems: [
      'HaoSail ML-393 5-in-1 Cast-Iron Machine',
      'Side Mortising Table Attachment & Chuck',
      '250 mm Carbide Saw Blade & 3 Pre-Installed Planer Knives',
      'Rip Fence & Angle Miter Gauge'
    ]
  },

  // ============================================================================
  // WORKSHOP, WAREHOUSE, PUMPS & AIR (+6 items -> 16 total)
  // ============================================================================

  // 63. Semi-Electric Hydraulic Pallet Stacker 1.5T / 3.0m
  {
    id: 'hs-ses-340k',
    sku: 'HS-CTD1530-STK',
    name: 'Semi-Electric Hydraulic Pallet Stacker HaoSail CTD-1530 (1.5T / 3.0m)',
    subtitle: '12V/120Ah Battery-Powered Hydraulic High-Lift Mast with Built-In Charger',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'material-handling',
    subCategoryLabel: 'Forklifts, Stackers & Rigging',
    price: 340000,
    originalPrice: 385000,
    rating: 4.9,
    reviewsCount: 18,
    inStock: true,
    stockCount: 4,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: palletStackerImg,
    specs: {
      motor: '1.6 kW DC Hydraulic Lift Pump + 12V / 120Ah Battery',
      voltage: '230V Built-In Smart Automatic Charger',
      amperage: '15 Amps Charger Draw',
      capacity: '1,500 kg Load Capacity · 3,000 mm (3.0m) Max Lift Height',
      footprint: '1,720 mm L x 780 mm W · Closed Mast: 2,080 mm',
      weightLbs: 940,
      warrantyYears: 3,
      rpm: '90 mm/sec Laden Lifting Speed · 1,150 mm Forks',
      arborOrSpindle: 'Dual C-Channel Heavy Steel Mast + Wire Safety Screen',
    },
    description: 'Semi-electric warehouse pallet stacker combining effortless push-button battery hydraulic lifting with compact manual steering. Stacks double-height Euro pallets onto warehouse racking or loads flatbed trucks without a full forklift.',
    features: [
      'Raises 1.5-tonne pallets up to 3.0 metres cleanly onto second-tier warehouse racks',
      'Compact turning radius operates effortlessly inside narrow 2.2-metre store aisles',
      'Protective wire-mesh mast screen shields operator visibility while guarding lift chains',
      'Built-in automatic smart battery charger plugs directly into any 230V wall socket'
    ],
    includedItems: [
      'HaoSail CTD-1530 1.5T/3.0m Semi-Electric Stacker',
      '12V 120Ah Heavy Deep-Cycle Battery Installed',
      'Integrated 230V Smart Battery Charger + Emergency Stop Key'
    ]
  },

  // 64. Diesel Counterbalance Forklift 3.0-Ton
  {
    id: 'hs-df-3650k',
    sku: 'HS-CPCD30-FRK',
    name: '3.0-Ton Diesel Counterbalance Forklift HaoSail CPCD-30',
    subtitle: '3-Metre Duplex Wide-View Mast, Hydraulic Powershift & Heavy Pneumatic Tyres',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'material-handling',
    subCategoryLabel: 'Forklifts, Stackers & Rigging',
    price: 3650000,
    originalPrice: 3950000,
    rating: 5.0,
    reviewsCount: 9,
    inStock: true,
    stockCount: 2,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'all',
    image: dieselForkliftImg,
    specs: {
      motor: '4-Cylinder Direct-Injection Diesel Engine (45 kW / 60 HP)',
      voltage: '12V Heavy Industrial Electrical System',
      amperage: 'N/A',
      capacity: '3,000 kg Rated Capacity (500 mm Load Center) · 3,000 mm Mast',
      footprint: '3,800 mm L (with 1,070 mm Forks) x 1,225 mm W x 2,120 mm H',
      weightLbs: 9410,
      warrantyYears: 3,
      rpm: '19 km/h Travel Speed · 20% Laden Gradeability',
      arborOrSpindle: 'Hydraulic Side-Shifter + Power Steering Axle',
    },
    description: 'Brand-new 3.0-tonne heavy-duty diesel counterbalance forklift engineered for Kenyan go-downs, container yards, timber mills, and manufacturing plants. Powered by a high-torque 4-cylinder diesel engine with hydraulic powershift transmission.',
    features: [
      'Integrated hydraulic fork side-shifter speeds up container stuffing and truck loading',
      'Wide-view duplex mast provides unobstructed forward visibility of fork tips',
      'Suspension driver seat, LED work lights, reversing buzzer, and overhead steel FOPS guard',
      'Heavy deep-tread pneumatic tyres handle unpaved gravel yards and concrete ramps'
    ],
    includedItems: [
      'Brand-New HaoSail CPCD-30 Diesel Forklift (0 Hours)',
      'Hydraulic Fork Side-Shifter Pre-Installed',
      'Full Filter & Spares Maintenance Kit + Operator Manual'
    ]
  },

  // 65. High-Strength Rigging Chain Block & Webbing Sling Kit
  {
    id: 'hs-rh-18k',
    sku: 'HS-HSZ2T-RIG',
    name: '2-Ton Chain Block Hoist & Polyester Sling Kit HaoSail HSZ-2T',
    subtitle: 'Grade-80 Load Chain Pulley Block (3m Lift), Dual 2T Webbing Slings & Shackles',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'material-handling',
    subCategoryLabel: 'Forklifts, Stackers & Rigging',
    price: 18500,
    originalPrice: 22500,
    rating: 4.8,
    reviewsCount: 42,
    inStock: true,
    stockCount: 26,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: riggingHoistImg,
    specs: {
      motor: 'Dual-Pawl Weston Mechanical Load Brake System',
      voltage: 'Manual Hand-Chain Gear Reduction',
      amperage: 'N/A',
      capacity: '2,000 kg (2.0-Ton) WLL · 3.0m Standard Chain Lift',
      footprint: '185 mm Compact Headroom Clearance',
      weightLbs: 38,
      warrantyYears: 3,
      rpm: '314N Hand Pull Effort at Rated Load',
      arborOrSpindle: 'G80 Manganese Alloy Chain + Dual Forged Bow Shackles',
    },
    description: 'Complete industrial machinery rigging kit bundling a 2-tonne Grade-80 steel chain block hoist with 2 heavy-duty 3m polyester webbing slings and forged alloy bow shackles for safe warehouse, crane, and gantry lifting.',
    features: [
      'Dual-pawl mechanical brake holds full 2,000 kg load immediately if hand pull stops',
      '360-degree forged swivel upper and lower hooks with heavy spring safety latches',
      'Color-coded 7:1 safety-factor polyester flat slings protect painted machinery surfaces',
      'Galvanized hand chain resists rust in humid coastal or outdoor construction sites'
    ],
    includedItems: [
      'HaoSail HSZ-2T Chain Block Hoist (3m Lift)',
      '2 x 2-Ton 3-Metre Reinforced Polyester Webbing Slings',
      '2 x Forged 3.25T Alloy Screw-Pin Bow Shackles'
    ]
  },

  // 66. Diesel 3-Inch High-Pressure Irrigation & Trash Water Pump
  {
    id: 'hs-wp-68k',
    sku: 'HS-DP80-PMP',
    name: '3-Inch Heavy-Duty Diesel Water Pump HaoSail DP-80 (10 HP)',
    subtitle: 'Self-Priming Cast-Iron Impeller Transfer & Irrigation Pump (60,000 L/hr)',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'pumps-water',
    subCategoryLabel: 'Industrial & Irrigation Water Pumps',
    price: 68000,
    originalPrice: 79000,
    rating: 4.9,
    reviewsCount: 33,
    inStock: true,
    stockCount: 14,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: waterPumpImg,
    specs: {
      motor: '10 HP (418 cc) Air-Cooled 4-Stroke Diesel Engine',
      voltage: 'Diesel Engine (12V Key-Start + Manual Recoil)',
      amperage: 'N/A',
      capacity: '80 mm (3") Inlet/Outlet · 60,000 L/hr · 32 m Total Head',
      footprint: '560 mm L x 460 mm W x 560 mm H',
      weightLbs: 122,
      warrantyYears: 2,
      rpm: '3,600 RPM Rated Operating Speed · 7 m Max Suction Lift',
      arborOrSpindle: 'Cast-Iron Volute & Silicon-Carbide Mechanical Seal',
    },
    description: 'High-volume 3-inch diesel transfer pump engineered for agricultural irrigation, quarry & foundation trench dewatering, and site water bowser filling across Kenya.',
    features: [
      'Wear-resistant cast-iron volute and semi-open impeller pass muddy site water cleanly',
      'Economical 10 HP diesel engine runs up to 5 hours per tank fill under continuous load',
      'Silicon-carbide mechanical shaft seal eliminates leakage even with abrasive silt',
      'Heavy-duty wrap-around tubular steel frame absorbs transport shock on site'
    ],
    includedItems: [
      'HaoSail DP-80 Diesel 3" Pump Set in Roll Cage',
      '3" Alloy Suction/Discharge Couplings & Clamps',
      'Heavy Steel Suction Strainer Basket + Toolkit'
    ]
  },

  // 67. Oil-Free Silent Dual-Motor Piston Air Compressor 50L
  {
    id: 'hs-sac-34k',
    sku: 'HS-OFS50-AIR',
    name: 'Oil-Free Silent Dual-Motor Air Compressor HaoSail OFS-50 (50L)',
    subtitle: 'Ultra-Quiet 58 dBA Zero-Oil Compressor for Clinics, Detailers & Finishing Spray',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'air-compressors',
    subCategoryLabel: 'Air Compressors & Air Tools',
    price: 34000,
    originalPrice: 40000,
    rating: 4.8,
    reviewsCount: 41,
    inStock: true,
    stockCount: 19,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: silentCompressorImg,
    specs: {
      motor: 'Dual 2 x 750W (2.0 HP Combined) Direct-Drive Copper Motors',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '6.8 Amps',
      capacity: '50-Litre Tank · 240 L/min Air Delivery · 8 Bar (115 PSI)',
      footprint: '710 mm L x 340 mm W x 650 mm H',
      weightLbs: 74,
      warrantyYears: 2,
      rpm: '1,400 RPM Slow-Speed Quiet Pumping (58 dBA @ 1m)',
      arborOrSpindle: 'Teflon Piston Rings + Twin Brass Pressure Gauges',
    },
    description: 'Whisper-quiet 50L oil-free workshop air compressor producing clean, oil-free compressed air at just 58 dBA. Ideal for automotive detailing, dental/medical clinics, cabinet fine-finish spray guns, and indoor brad nailers.',
    features: [
      '100% oil-free Teflon piston design delivers contaminant-free air for clearcoat spraying',
      'Independent twin 750W motors fill the 50L pressure vessel from 0 to 8 Bar in 85 seconds',
      'Ultra-low 58 dBA acoustic profile allows indoor workshop use without ear protection',
      'Solenoid pressure unloader makes cold restarts effortless on standard 13A sockets'
    ],
    includedItems: [
      'HaoSail OFS-50 50L Silent Air Compressor',
      'Dual Intake Noise Silencer Filters & Wheel Kit',
      '5m Coiled PU Air Hose with Brass Quick Coupler'
    ]
  },

  // 68. 1500W SDS-Max Rotary Hammer & Pneumatic Impact Wrench Kit
  {
    id: 'hs-rh-16k',
    sku: 'HS-RH1500-KIT',
    name: '1500W SDS-Max Rotary Hammer & Pneumatic Wrench Kit HaoSail RH-1500',
    subtitle: '12-Joule Concrete Breaker Drill + 1/2" Twin-Hammer Air Impact Wrench Bundle',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'hand-power-tools',
    subCategoryLabel: 'Handheld & Pneumatic Power Tools',
    price: 16500,
    originalPrice: 20500,
    rating: 4.8,
    reviewsCount: 49,
    inStock: true,
    stockCount: 32,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: rotaryHammerImg,
    specs: {
      motor: '1,500W Heavy Armature Motor (12 Joules Impact Energy)',
      voltage: '230V / 1-Phase / 50Hz (+ 6.3 Bar Air Tool)',
      amperage: '6.8 Amps',
      capacity: '40 mm Concrete Core Drilling · 680 Nm Air Impact Torque',
      footprint: '480 mm x 380 mm x 140 mm Heavy Blow-Molded Case',
      weightLbs: 26,
      warrantyYears: 2,
      rpm: '550 RPM / 3,200 BPM Rotary + Chisel Lock Modes',
      arborOrSpindle: 'SDS-Max Quick-Lock Chuck + 1/2" Square Drive Wrench',
    },
    description: 'Dual-trade site power kit pairing a high-impact 1500W SDS-Max rotary demolition hammer with a 1/2-inch pneumatic twin-hammer impact wrench. Ideal for anchoring HaoSail 2-post/4-post vehicle lifts into concrete slabs and running wheel lug maintenance.',
    features: [
      'Delivers 12 Joules of impact force for drilling M18 lift anchor bolts and chipping concrete',
      'Anti-vibration damped rear handle minimizes operator fatigue during anchor drilling',
      'Matched 1/2" twin-hammer pneumatic impact wrench tightens suspension and lug bolts rapidly',
      'Supplied with point chisel, flat chisel, masonry SDS bits, and heavy carry trunk'
    ],
    includedItems: [
      'HaoSail 1500W SDS-Max Rotary Hammer Drill',
      '1/2" Pneumatic Twin-Hammer Air Impact Wrench (680 Nm)',
      '2 SDS Masonry Bits + Flat & Point Demolition Chisels',
      'Heavy-Duty Blow-Molded Workshop Carry Case'
    ]
  },

  // ============================================================================
  // 2026 PRICELIST ADDITIONS — AUTO MAINTENANCE (+19 items)
  // ============================================================================

  // 69. Full-Arm Assist Tyre Changer HaoSail TC-980 (280,000)
  {
    id: 'hs-tc-full-280k',
    sku: 'HS-TC980-AST',
    name: 'Full-Arm Assist Tyre Changer Machine HaoSail TC-980 Tilt-Back',
    subtitle: 'Pneumatic Tilt-Back Column with Run-Flat & Low-Profile Right Assist Arm (10"–26")',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'tyre-wheel',
    subCategoryLabel: 'Tyre & Wheel Service',
    price: 280000,
    originalPrice: 315000,
    rating: 4.9,
    reviewsCount: 19,
    inStock: true,
    stockCount: 6,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: pdfTyreChangerFullArmImg,
    specs: {
      motor: '1.1 kW (1.5 HP) High-Torque Reversible Motor',
      voltage: '230V / 1-Phase / 50Hz (8–10 Bar Air)',
      amperage: '10.0 Amps',
      capacity: 'External Clamp: 10"–24" · Internal Clamp: 12"–26"',
      footprint: '1,120 mm W x 960 mm D x 1,920 mm H',
      weightLbs: 680,
      warrantyYears: 3,
      rpm: '7 / 14 RPM Dual-Speed Turntable + Pneumatic Tilt Column',
      arborOrSpindle: 'Right Pneumatic Helper Arm with Bead Depressor Roller & Lifting Disc',
    },
    description: 'Heavy commercial full-arm automatic tyre changer built for run-flat tyres, SUV low-profile alloy rims, and high-volume urban tyre fitment centers.',
    features: [
      'Pneumatic tilt-back main tower locks at the push of a pedal for fast repeat wheel swaps',
      'Multifunction right assist arm presses stiff run-flat sidewalls effortlessly without rim scuffing',
      '2,500 kg pneumatic side bead breaker cylinder with dual-axis articulation blade',
      'Built-in air filter-regulator-lubricator (FRL) protects pneumatic valves and pistons'
    ],
    includedItems: [
      'HaoSail TC-980 Full-Arm Assist Tyre Changer',
      'Pneumatic Right-Side Helper Column with Roller & Presser',
      'Filter-Regulator-Lubricator & Clip-On Tyre Inflator Gauge',
      'Alloy Rim Plastic Protectors & Tyre Lever Bar'
    ]
  },

  // 70. Heavy Truck & Bus Tyre Changer HaoSail TTC-560 (950,000)
  {
    id: 'hs-tc-trk-950k',
    sku: 'HS-TTC560-TRK',
    name: 'Heavy Truck & Bus Tyre Changer Machine HaoSail TTC-560 Electro-Hydraulic',
    subtitle: 'Universal 14"–26" Electro-Hydraulic Rim Clamping for Trucks, Buses & Tractors',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'tyre-wheel',
    subCategoryLabel: 'Tyre & Wheel Service',
    price: 950000,
    originalPrice: 1050000,
    rating: 5.0,
    reviewsCount: 11,
    inStock: true,
    stockCount: 3,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfTruckTyreChangerImg,
    specs: {
      motor: '2.2 kW Gearbox Motor + 1.5 kW Hydraulic Pump Unit',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '9.5 Amps',
      capacity: '14"–26" Rim Diameter · Max Wheel Dia: 1,600 mm · Max Width: 780 mm',
      footprint: '2,000 mm L x 1,550 mm W x 1,050 mm H',
      weightLbs: 1250,
      warrantyYears: 3,
      rpm: 'Dual-Direction Hydraulic Chuck Rotation · 24V Safe Remote Console',
      arborOrSpindle: 'Self-Centering 4-Jaw Hydraulic Chuck (Max Wheel Weight 500 kg)',
    },
    description: 'Commercial electro-hydraulic truck, bus, and agricultural tyre changer designed for transport fleet depots, highway tyre bays, and PSV Sacco workshops.',
    features: [
      'Lifts, clamps, breaks beads, and mounts 17.5"–26" tubeless and split-ring truck tyres effortlessly',
      'Portable low-voltage 24V joystick control pedestal lets one technician monitor both sides',
      'Hydraulic traveling tool carriage rotates bevel disc and mounting hook into position rapidly',
      'Quickly adjustable chuck jaw extensions adapt from light trucks to heavy prime movers'
    ],
    includedItems: [
      'HaoSail TTC-560 Heavy Truck Tyre Changer Chassis',
      'Mobile 24V Control Pedestal with Joystick & Foot Pedals',
      'Heavy Truck Bead Clamp, Long Tyre Bar & Grease Bucket Holder'
    ]
  },

  // 71. Heavy Truck Tyre Vulcanizer Machine HaoSail VZ-900 (90,000)
  {
    id: 'hs-vlc-trk-90k',
    sku: 'HS-VZ900-TRK',
    name: 'Heavy Truck & Tractor Tyre Vulcanizer Machine HaoSail VZ-900 Pedestal',
    subtitle: 'Dual-Head Floor Stand Thermostatic Vulcanizer for Truck Sidewalls & Crown Repairs',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'tyre-wheel',
    subCategoryLabel: 'Tyre & Wheel Service',
    price: 90000,
    originalPrice: 105000,
    rating: 4.9,
    reviewsCount: 16,
    inStock: true,
    stockCount: 8,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: pdfTruckVulcanizerImg,
    specs: {
      motor: 'Dual 500W (1,000W Total) Thermostatic Heating Plates',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '4.5 Amps',
      capacity: 'Truck & Agricultural Tyres 6.50–20 up to 12.00R20 & 11R22.5',
      footprint: '650 mm L x 420 mm W x 1,450 mm H',
      weightLbs: 155,
      warrantyYears: 2,
      rpm: '140°C–165°C Auto Constant Heat · 0–120 Min Timer',
      arborOrSpindle: 'Screw-Jack Handwheel C-Arm + Rotating Contoured Heating Shoes',
    },
    description: 'Deep-throat pedestal truck tyre vulcanizer engineered for repairing deep tread cuts, shoulder injuries, and inner-tube splices on heavy commercial truck tyres.',
    features: [
      'Independent top and bottom heating elements cure thick truck casings inside and out simultaneously',
      'Deep heavy-walled steel C-frame reaches across wide 315/80R22.5 commercial truck tyres',
      'Supplied with interchangeable curved matrices for tread crown, shoulder, and sidewall contours',
      'Automatic digital timer cuts heater power at cure completion to prevent rubber scorching'
    ],
    includedItems: [
      'HaoSail VZ-900 Pedestal Truck Vulcanizer Unit',
      '6 Interchangeable Contoured Aluminium Curing Matrices',
      'Heavy-Duty Clamping Handwheel & Cushion Pad'
    ]
  },

  // 72. High-Rise Scissor Alignment Car Lift HaoSail HSL-4000 (1,000,000)
  {
    id: 'hs-sl-high-1000k',
    sku: 'HS-HSL4000-HGH',
    name: 'High-Rise Scissor Alignment Car Lift HaoSail HSL-4000 (4.0-Ton)',
    subtitle: 'Full-Height 1,850mm Runway Scissor Hoist with Integrated Rolling Jack & Alignment Plates',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'vehicle-lifts',
    subCategoryLabel: 'Vehicle Lifts (2P / 4P / Scissor)',
    price: 1000000,
    originalPrice: 1120000,
    rating: 5.0,
    reviewsCount: 14,
    inStock: true,
    stockCount: 3,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfScissorLiftHighRiseImg,
    specs: {
      motor: '3.0 kW Electro-Hydraulic Station with Control Cabinet',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '8.5 Amps',
      capacity: '4,000 kg Lifting Capacity · 1,850 mm Max Standing Lift Height',
      footprint: '4,600 mm Runway Length x 2,120 mm Overall Width',
      weightLbs: 4100,
      warrantyYears: 5,
      rpm: '50-Second Smooth Rise · Pneumatic Safety Ratchet Locks',
      arborOrSpindle: 'Synchronized Four-Cylinder Hydraulic System + Rolling Wheel-Free Jack',
    },
    description: 'Full-rise electro-hydraulic scissor alignment lift with integrated center wheel-free secondary jack, front turntable pockets, and rear slip plates for precision 3D alignment bays.',
    features: [
      'Lifts vehicles a full 1.85 metres for comfortable stand-up underbody mechanical and alignment service',
      'Secondary wheel-free lifting table raises all four tyres clear of the runway for brake & suspension work',
      'Dual photoelectric synchronization sensors maintain dead-level runway height under uneven loads',
      'Automatic pneumatic safety pawl locks disengage smoothly via push-button control console'
    ],
    includedItems: [
      'HaoSail HSL-4000 Dual-Runway High-Rise Scissor Lift',
      'Standing Electro-Hydraulic Control Cabinet',
      'Rear Alignment Slip Plates, Front Turntable Pockets & 4 Rubber Blocks',
      'Approach Ramps & Anchor Bolts Kit'
    ]
  },

  // 73. On-Ground Inspection Pit Rack Track System HaoSail PR-400 (400,000)
  {
    id: 'hs-pit-ong-400k',
    sku: 'HS-PR400-ONG',
    name: 'On-Ground Inspection Pit Rack Alignment Platform HaoSail PR-400',
    subtitle: 'Surface-Mounted Precision Level Track with Front Turntable Recesses & Rear Slip Plates',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'vehicle-lifts',
    subCategoryLabel: 'Vehicle Lifts (2P / 4P / Scissor)',
    price: 400000,
    originalPrice: 445000,
    rating: 4.8,
    reviewsCount: 12,
    inStock: true,
    stockCount: 4,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfPitRackImg,
    specs: {
      motor: 'Heavy Structural Surface-Mount Inspection Frame (Non-Powered)',
      voltage: 'Mechanical / Air Optional for Rolling Jack',
      amperage: 'N/A',
      capacity: '4,500 kg Static Axle Load · Built for 3D Wheel Alignment',
      footprint: '4,800 mm L x 2,180 mm W (Bolt-Down Concrete Slab Surface)',
      weightLbs: 1580,
      warrantyYears: 5,
      rpm: '±0.5 mm Runway Flatness Calibration Tolerance',
      arborOrSpindle: 'Removable Turntable Recess Covers + Long Ball-Bearing Rear Slip Plates',
    },
    description: 'Precision leveled surface-mount inspection pit rack that turns any concrete service pit into a dead-level 3D wheel alignment station without breaking deep floor recesses.',
    features: [
      'Bolts directly atop an existing garage inspection pit with micro-shimmable leveling feet',
      'Heavy diamond-tread steel runways with wheel chocks and drive-on approach ramps',
      'Precision dual-bearing rear slip plates eliminate lateral suspension scrub during toe checks',
      'Open center runway rail accommodates rolling pit jacks for axle-free camber adjustments'
    ],
    includedItems: [
      'Left & Right On-Ground Precision Runways with Cross-Bracing',
      'Pair of Integrated Ball-Bearing Rear Slip Plates',
      'Pair of Mechanical Turntables & Drive-On Approach Ramps'
    ]
  },

  // 74. In-Ground Flush Inspection Pit Rack System HaoSail PR-450 (450,000)
  {
    id: 'hs-pit-ing-450k',
    sku: 'HS-PR450-ING',
    name: 'In-Ground Flush Inspection Pit Rack Alignment System HaoSail PR-450',
    subtitle: 'Floor-Flush Recessed Alignment Track with Pit-Jack Rails & Locking Slip Plates',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'vehicle-lifts',
    subCategoryLabel: 'Vehicle Lifts (2P / 4P / Scissor)',
    price: 450000,
    originalPrice: 495000,
    rating: 4.9,
    reviewsCount: 10,
    inStock: true,
    stockCount: 3,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfPitRackImg,
    specs: {
      motor: 'Flush-Recessed Alignment Runway & Pit Curb Frame',
      voltage: 'Mechanical / Air Optional for Rolling Jack',
      amperage: 'N/A',
      capacity: '5,000 kg Static Axle Load · Commercial 3D Alignment Bay',
      footprint: '5,000 mm L x 2,200 mm W (Recessed Flush-Floor Curb)',
      weightLbs: 1820,
      warrantyYears: 5,
      rpm: '±0.3 mm Laser-Leveled Runway Tolerance',
      arborOrSpindle: 'Heavy Galvanized Pit Curb Edging + Rolling Bridge Jack Track',
    },
    description: 'Drive-over flush-mounted inspection pit rack engineered for high-throughput alignment centers where zero ramp step clearance speeds bay drive-in and accommodates low sports sedans.',
    features: [
      'Sits completely flush with surrounding workshop epoxy floor for zero approach ramp obstruction',
      'Includes heavy-gauge steel pit-edge curbing angle and precision levelling bolts',
      'Extended rear slip plates with pneumatic pin locks handle short to long-wheelbase 4x4s',
      'Inner C-channel rail supports heavy rolling hydraulic pit jacks for front-end lifting'
    ],
    includedItems: [
      'Complete In-Ground Flush Runway Track Assembly',
      'Recessed Pit Edge Curb Angles & Anchor Bolt Kit',
      'Rear Ball-Bearing Slip Plates & Front Turntable Set'
    ]
  },

  // 75. Manual Coil & Strut Spring Compressor HaoSail SC-1000 (40,000)
  {
    id: 'hs-spr-man-40k',
    sku: 'HS-SC1000-MAN',
    name: 'Manual Floor Coil & MacPherson Strut Spring Compressor HaoSail SC-1000',
    subtitle: 'Ratcheting Safety-Cage Vertical Spring Press for Sedans & 4x4 Struts (1.0-Ton)',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 40000,
    originalPrice: 48000,
    rating: 4.8,
    reviewsCount: 24,
    inStock: true,
    stockCount: 14,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfSpringCompressorImg,
    specs: {
      motor: 'Heavy Cast-Iron Acme Screw Gear Drive',
      voltage: 'Manual Crank / 1/2" Ratchet Drive',
      amperage: 'N/A',
      capacity: '1,000 kg Compression Force · Spring Dia: 100–250 mm',
      footprint: '480 mm x 400 mm Base x 1,140 mm H',
      weightLbs: 78,
      warrantyYears: 2,
      rpm: '7-Hole Vertical Locking Positions (Up to 500 mm Strut Stroke)',
      arborOrSpindle: 'Dual Forged Vinyl-Coated Spring Clasp Yokes',
    },
    description: 'Safe floor-mounted manual MacPherson strut spring compressor eliminating the hazard of portable two-hook hand compressors during shock absorber replacements.',
    features: [
      'Single technician safely compresses stiff SUV and passenger coil springs in seconds',
      'Included upper and lower forged clasp yokes accept 4-inch to 10-inch diameter springs',
      'Integrated lower strut lock bracket stabilizes damper bodies while unzipping top mount nuts',
      'Bolt-down base flanges keep the tower rock-steady on workshop concrete floors'
    ],
    includedItems: [
      'HaoSail SC-1000 Vertical Spring Compressor Stand',
      'Small & Large Interchangeable Spring Clasp Jaws',
      'Operating Handle Crank & Safety Retention Strap'
    ]
  },

  // 76. Hydraulic Coil Spring Compressor Stand HaoSail HSC-1500 (45,000)
  {
    id: 'hs-spr-hyd-45k',
    sku: 'HS-HSC1500-HYD',
    name: 'Hydraulic Foot-Operated Coil Spring Compressor HaoSail HSC-1500 (1.5-Ton)',
    subtitle: 'Hands-Free Foot-Pump Strut Press with Safety Retaining Chain & Guard',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 45000,
    originalPrice: 54000,
    rating: 4.9,
    reviewsCount: 21,
    inStock: true,
    stockCount: 12,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfSpringCompressorImg,
    specs: {
      motor: '1.5-Ton Foot-Actuated Hydraulic Bottle Ram',
      voltage: 'Manual Foot Hydraulic (No Power Required)',
      amperage: 'N/A',
      capacity: '1,500 kg Compression Force · Max Strut Length: 780 mm',
      footprint: '500 mm x 420 mm Wide Base x 1,180 mm H',
      weightLbs: 92,
      warrantyYears: 2,
      rpm: '325 mm Hydraulic Ram Stroke + Slow-Release Foot Pedal',
      arborOrSpindle: '4 Adjustable Claw Hooks + Safety Retention Chain',
    },
    description: 'Commercial foot-operated hydraulic coil spring compressor built for busy suspension bays servicing Hilux, Prado, Land Cruiser, and sedan MacPherson struts.',
    features: [
      'Hands-free foot pump pedal raises the hydraulic saddle smoothly while both hands hold the strut',
      'High 1,500 kg hydraulic force compresses heavy-duty 4x4 lift springs effortlessly',
      'Heavy-gauge steel locking jaws adjust quickly across 7 column heights',
      'Safety chain encircles spring coils during compression for extra workshop protection'
    ],
    includedItems: [
      'HaoSail HSC-1500 Hydraulic Strut Compressor Frame',
      'Foot-Operated 1.5T Hydraulic Pump Cylinder',
      'Set of 4 Interchangeable Yoke Claws & Safety Chain'
    ]
  },

  // 77. 3-Tonne Safety Axle Jack Stands (Pair) HaoSail JS-3T (4,000)
  {
    id: 'hs-sst-3t-4k',
    sku: 'HS-JS3T-PAIR',
    name: '3-Tonne Heavy-Duty Safety Axle Jack Stands (Pair) HaoSail JS-3T',
    subtitle: 'Self-Locking Ductile Ratchet Bar Axle Stands with Double-Lock Safety Pin (290–425 mm)',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 4000,
    originalPrice: 5000,
    rating: 4.8,
    reviewsCount: 44,
    inStock: true,
    stockCount: 60,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfSafetyStandsImg,
    specs: {
      motor: 'Mechanical Sawtooth Ductile Iron Ratchet Column',
      voltage: 'Non-Electric Safety Equipment',
      amperage: 'N/A',
      capacity: '3,000 kg (3.0-Ton) per Pair · Height: 290–425 mm',
      footprint: '195 mm x 175 mm Wide Pyramid Welded Base (Each)',
      weightLbs: 15,
      warrantyYears: 3,
      rpm: '10-Position Sawtooth Ratchet + Secondary Lock Pin',
      arborOrSpindle: 'Wide V-Notch Load Saddle with Welded Foot Pads',
    },
    description: 'Essential garage safety stands in signature HaoSail blue for supporting sedans, vans, and light pickups after raising with a floor jack.',
    features: [
      'Dual safety lock: ductile iron ratchet pawl plus secondary solid steel safety pin',
      'Wide pyramid welded sheet-steel base prevents sinking on warm asphalt or garage floors',
      'Notched saddle cradles pinch welds, control arms, and solid axle tubes cleanly',
      'Supplied as a matched 2-stand pair'
    ],
    includedItems: [
      '2 x HaoSail JS-3T 3-Tonne Safety Jack Stands',
      '2 x Tethered Solid Steel Safety Lock Pins'
    ]
  },

  // 78. 6-Tonne Heavy-Duty Safety Axle Jack Stands (Pair) HaoSail JS-6T (8,000)
  {
    id: 'hs-sst-6t-8k',
    sku: 'HS-JS6T-PAIR',
    name: '6-Tonne Commercial Truck Safety Axle Stands (Pair) HaoSail JS-6T',
    subtitle: 'Extra-Tall Ratchet Support Stands with Double Safety Lock for 4x4s & Canters (395–605 mm)',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 8000,
    originalPrice: 10000,
    rating: 4.9,
    reviewsCount: 38,
    inStock: true,
    stockCount: 40,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfSafetyStandsImg,
    specs: {
      motor: 'Forged Ductile Iron Multi-Tooth Ratchet Bar',
      voltage: 'Non-Electric Safety Equipment',
      amperage: 'N/A',
      capacity: '6,000 kg (6.0-Ton) per Pair · Height: 395–605 mm',
      footprint: '275 mm x 250 mm Reinforced Wide Foot Base (Each)',
      weightLbs: 28,
      warrantyYears: 3,
      rpm: '12-Step Ratchet Adjustment + Through-Pin Safety Lock',
      arborOrSpindle: 'Deep Cradle V-Saddle for Heavy SUV & Truck Axles',
    },
    description: 'Heavy tall-chassis 6-tonne axle stand pair built for high-clearance 4x4s, Land Cruisers, minibuses, and light commercial trucks.',
    features: [
      'Extra-tall 605 mm maximum extension clears lifted 4x4 chassis rails easily',
      'Double locking mechanism combines counterweight pawl and positive lock pin',
      'Heavy-gauge folded steel base with anti-sink foot plates distributes load evenly',
      'Supplied as a matched pair finished in chip-resistant HaoSail blue'
    ],
    includedItems: [
      '2 x HaoSail JS-6T 6-Tonne Heavy Safety Jack Stands',
      '2 x Secondary Locking Safety Pins'
    ]
  },

  // 79. Long-Reach 5-Tonne Commercial Trolley Floor Jack HaoSail FJ-5000 (90,000)
  {
    id: 'hs-fj-5t-90k',
    sku: 'HS-FJ5000-HD',
    name: 'Long-Reach 5-Tonne Commercial Trolley Floor Jack HaoSail FJ-5000',
    subtitle: 'Extended Chassis Air/Manual Hydraulic Floor Jack for Lorries, Buses & Farm Equipment',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 90000,
    originalPrice: 105000,
    rating: 4.9,
    reviewsCount: 22,
    inStock: true,
    stockCount: 9,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: floorJackImg,
    specs: {
      motor: 'Heavy Single-Piece Cast Hydraulic Power Unit',
      voltage: 'Manual Foot + Handle Pump (No Power Required)',
      amperage: 'N/A',
      capacity: '5,000 kg (5.0-Ton) · Lift Range: 150–560 mm',
      footprint: '1,340 mm Long Chassis x 390 mm W',
      weightLbs: 195,
      warrantyYears: 3,
      rpm: 'Foot-Pedal Fast Saddle Approach + T-Handle 3-Position Lock',
      arborOrSpindle: 'Heavy Forged Steel Load Arm & Wide Steel Wheels',
    },
    description: 'Long-chassis 5-tonne commercial service floor jack built to reach deep under front and rear axles of Canters, Matatus, tractors, and delivery vans.',
    features: [
      'Extra-long 1.34-metre frame reaches recessed truck front beams without crawling under the bumper',
      'Foot pump pedal rapidly brings the saddle up to axle contact before heavy handle pumping',
      'Internal overload safety valve protects seals against excessive weight',
      'Heavy machined steel front wheels and rear swivel casters track smoothly over workshop concrete'
    ],
    includedItems: [
      'HaoSail FJ-5000 5-Ton Long-Reach Trolley Jack',
      'Locking 3-Position T-Handle Assembly'
    ]
  },

  // 80. Heavy Bus & Truck 10-Tonne Trolley Floor Jack HaoSail FJ-10T (120,000)
  {
    id: 'hs-fj-10t-120k',
    sku: 'HS-FJ10T-TRK',
    name: 'Heavy Bus & Truck 10-Tonne Commercial Trolley Floor Jack HaoSail FJ-10T',
    subtitle: 'Ultra-Heavy 10-Tonne Hydraulic Service Jack for Coaches, Tippers & Earthmovers',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'jacks-hoists',
    subCategoryLabel: 'Jacks, Cranes & Tool Sets',
    price: 120000,
    originalPrice: 138000,
    rating: 5.0,
    reviewsCount: 15,
    inStock: true,
    stockCount: 5,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: floorJackImg,
    specs: {
      motor: 'Industrial 10-Ton Hydraulic Ram + Foot Quick-Lift',
      voltage: 'Manual Hydraulic Pump (No Power Required)',
      amperage: 'N/A',
      capacity: '10,000 kg (10.0-Ton) · Lift Range: 165–580 mm',
      footprint: '1,520 mm Long Chassis x 460 mm W',
      weightLbs: 285,
      warrantyYears: 3,
      rpm: 'T-Handle Safety Lock + Knurled Release Twist Valve',
      arborOrSpindle: 'Solid Plate Steel Sideframes with Oversized Saddle Pad',
    },
    description: 'Top-capacity 10-tonne commercial workshop floor jack engineered for highway transport depots, bus companies, quarry trucks, and heavy agricultural machinery bays.',
    features: [
      'True 10,000 kg lift rating supports loaded commercial rear differentials and coach axles',
      '1.52-metre extra-long reach places pump handle well outside the vehicle wheel arch',
      'Twin return springs retract the saddle promptly when lowered unloaded',
      'Heavy-wall steel plate chassis with solid forged steel casters built for industrial yards'
    ],
    includedItems: [
      'HaoSail FJ-10T 10-Ton Heavy Floor Jack',
      '3-Position Locking Long T-Handle'
    ]
  },

  // 81. 70L Luxury-Head Pneumatic Waste Oil Drainer HaoSail OD-70L (45,000)
  {
    id: 'hs-od-lux-45k',
    sku: 'HS-OD70L-LUX',
    name: '70L Luxury-Head Pneumatic Waste Oil Drainer HaoSail OD-70L (Glass Cup)',
    subtitle: 'Air-Operated 70L Tank with Transparent Borosilicate Oil Sight Chamber & Suction Probes',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'lubrication',
    subCategoryLabel: 'Lubrication & Greasing',
    price: 45000,
    originalPrice: 54000,
    rating: 4.9,
    reviewsCount: 27,
    inStock: true,
    stockCount: 15,
    freightTier: 'standard-ground',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: 'all',
    image: oilDrainerImg,
    specs: {
      motor: 'Pneumatic Venturi Vacuum Extractor & Air Evacuation',
      voltage: 'Compressed Air (6–8 Bar Supply)',
      amperage: 'N/A',
      capacity: '70 Litre Coated Tank + 10L Borosilicate Glass Inspection Cylinder',
      footprint: '480 mm x 420 mm x 1,420–1,800 mm Adjustable Funnel Height',
      weightLbs: 66,
      warrantyYears: 2,
      rpm: 'Venturi Vacuum Draw: 1.5–2.2 L/min · 1–2 Bar Tank Purge',
      arborOrSpindle: 'Transparent Graduated Pre-Chamber + Telescopic Catch Pan',
    },
    description: 'Deluxe luxury-head oil drainer and dipstick vacuum extractor featuring an illuminated transparent borosilicate measurement chamber so mechanics can inspect extracted oil clarity and volume in real time.',
    features: [
      'Graduated transparent measuring cylinder clearly shows extracted crankcase volume and debris',
      'Wide anti-splash height-adjustable steel funnel aligns easily under 2-post car lifts',
      'Pressurized air purge empties the 70L reservoir cleanly into waste drums via gooseneck pipe',
      'Supplied with 6 rigid copper and flexible nylon dipstick suction probes'
    ],
    includedItems: [
      'HaoSail OD-70L Luxury-Head Oil Drainer & Extractor Unit',
      '10L Borosilicate Measuring Pre-Chamber Assembly',
      '6 Suction Probes + BMW/VW/Mercedes Dipstick Adaptors'
    ]
  },

  // 82. Pneumatic Greasing Machine 13kg HaoSail PGP-13 (30,000)
  {
    id: 'hs-pgp-13k-30k',
    sku: 'HS-PGP13-PMP',
    name: 'Portable 13kg Pneumatic Greasing Machine HaoSail PGP-13',
    subtitle: 'Mobile 50:1 Air-Operated 13kg Chassis Lubricator Cart with Wheels & Booster Gun',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'lubrication',
    subCategoryLabel: 'Lubrication & Greasing',
    price: 30000,
    originalPrice: 36000,
    rating: 4.8,
    reviewsCount: 31,
    inStock: true,
    stockCount: 20,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: greasePumpImg,
    specs: {
      motor: '50:1 High-Pressure Air Piston Pump',
      voltage: 'Compressed Air (6–8 Bar Input)',
      amperage: 'N/A',
      capacity: '13 kg Integral Steel Grease Hopper · Output up to 400 Bar',
      footprint: '340 mm W x 380 mm D x 780 mm H',
      weightLbs: 32,
      warrantyYears: 2,
      rpm: '850 g/min Continuous Grease Output',
      dustPortSize: '4-Metre High-Pressure Reinforced Hose + 360° Swivel Gun',
    },
    description: 'Compact 13kg wheeled pneumatic grease dispenser for fast undercarriage, prop-shaft, and kingpin lubrication in passenger garages and earthmoving service bays.',
    features: [
      '50:1 air motor develops 300–400 Bar injection pressure to clear stiff chassis grease nipples',
      'Includes rubber-edged follower plate to prevent air pockets and pump down every gram of grease',
      'Mounted on a rugged 2-wheel pull trolley for effortless bay-to-bay transport',
      'Supplied with 4m high-pressure rubber hose and 360° rotary Z-swivel control nozzle'
    ],
    includedItems: [
      'HaoSail PGP-13 13kg Drum & Trolley Cart',
      '50:1 Air Pump Head with Pressure Gauge',
      'Follower Plate, 4m HP Hose & Control Grease Gun'
    ]
  },

  // 83. Portable 8L Foot/Manual Greasing Machine HaoSail GM-08L (10,000)
  {
    id: 'hs-pgp-8l-10k',
    sku: 'HS-GM08L-MAN',
    name: 'Portable 8-Litre Manual Foot-Operated Grease Pump HaoSail GM-08L',
    subtitle: 'Zero-Power High-Pressure Field Chassis Greasing Bucket for Tractors & Site Fleets',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'lubrication',
    subCategoryLabel: 'Lubrication & Greasing',
    price: 10000,
    originalPrice: 13000,
    rating: 4.7,
    reviewsCount: 39,
    inStock: true,
    stockCount: 32,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: greasePumpImg,
    specs: {
      motor: 'High-Pressure Spring-Assisted Manual Plunger',
      voltage: 'Manual Hand/Foot Pump (Zero Air or Power Needed)',
      amperage: 'N/A',
      capacity: '8 Litre Sealed Grease Canister · 250 Bar Working Pressure',
      footprint: '290 mm Dia x 460 mm H',
      weightLbs: 19,
      warrantyYears: 2,
      rpm: '5g per Full Pedal/Lever Stroke',
      dustPortSize: '2.5m High-Pressure Flexible Grease Hose & Needle Coupler',
    },
    description: 'Compact manual 8-litre bulk greasing machine ideal for field mechanics, shamba tractors, and transport lorries where compressed air lines are unavailable.',
    features: [
      'Delivers up to 250 Bar output using foot pedal or hand lever without electricity or air',
      'Spring-loaded steel follower plate keeps grease primed cleanly down to the bottom of the bucket',
      'Reinforced carry handle and non-slip foot plate keep the canister planted on dirt or gravel',
      'Fits inside any pickup toolbox or service van for emergency roadside greasing'
    ],
    includedItems: [
      'HaoSail GM-08L 8-Litre Grease Bucket Assembly',
      '2.5m Hydraulic Hose & High-Pressure Control Nozzle'
    ]
  },

  // 84. Infrared Curing Auto Spray Booth HaoSail SB-6800IR (1,500,000)
  {
    id: 'hs-sb-ir-1500k',
    sku: 'HS-SB6800-IR',
    name: 'Electric Infrared Auto Spray Booth Machine HaoSail SB-6800IR',
    subtitle: '7m Down-Draft Automotive Paint & Baking Booth with 24kW Carbon Infrared Curing Tubes',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'paint-spray-booth',
    subCategoryLabel: 'Spray Booth & Finishing',
    price: 1500000,
    originalPrice: 1680000,
    rating: 4.9,
    reviewsCount: 13,
    inStock: true,
    stockCount: 2,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: sprayBoothImg,
    specs: {
      motor: 'Dual 4.0 kW Intake + 5.5 kW Exhaust Turbines + 24 kW IR Lamps',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '42.0 Amps (with Full IR Cure Bank)',
      capacity: 'Internal Chamber: 6.9m L x 3.9m W x 2.7m H (Full Sedan/SUV)',
      footprint: '7.0m L x 5.2m W x 3.3m H',
      weightLbs: 5900,
      warrantyYears: 5,
      rpm: '24,000 m³/h Air Circulation · Zoned Quartz/Carbon IR Baking (80°C)',
      arborOrSpindle: '8 Groups of 3kW Short-Wave Infrared Curing Emitters',
    },
    description: 'Zero-diesel clean electric infrared spray & baking booth designed for urban collision centers in Nairobi and Mombasa. Cures clearcoat from the metal panel outward in 15 minutes with zero burner soot or fuel storage tanks.',
    features: [
      'Short-wave carbon infrared lamps bake single panels or the entire vehicle with selective zone switches',
      'Zero diesel storage required—clean 3-phase electric operation meets municipal urban zoning',
      '50mm EPS rock-wool insulated steel wall panels lock heat cleanly inside the cabin',
      'Full overhead ceiling diffusion filters and dual exhaust turbine extractors eliminate paint mist'
    ],
    includedItems: [
      'Modular 7m Insulated Cabin Panels, Entry Doors & Ramps',
      'Intake & Exhaust Centrifugal Blower Units with Ducting',
      '8-Bank Infrared Baking Emitter System & Digital PLC Control Panel',
      'Ceiling Micro-Filter & Floor Glass Fiber Media Set'
    ]
  },

  // 85. Digital 12V/24V Battery Tester & Printer Analyzer HaoSail DY3015C (40,000)
  {
    id: 'hs-bt-40k',
    sku: 'HS-DY3015C-BAT',
    name: 'Digital 12V/24V Battery Tester & Thermal Printer Analyzer HaoSail DY3015C',
    subtitle: 'Conductance Cranking, Charging & Alternator Ripple Analyzer with Instant Receipt Printer',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'ac-diagnostics',
    subCategoryLabel: 'A/C Service & Diagnostics',
    price: 40000,
    originalPrice: 48000,
    rating: 4.9,
    reviewsCount: 28,
    inStock: true,
    stockCount: 16,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'cordless-18v',
    image: pdfBatteryTesterImg,
    specs: {
      motor: 'Microprocessor Conductance & Ripple Sensing Circuit',
      voltage: '12V & 24V Automotive / Commercial Batteries (8–30V DC)',
      amperage: 'Measures 100 – 2,000 CCA (EN / SAE / JIS / DIN / IEC)',
      capacity: 'Tests Flooded, AGM Flat, AGM Spiral, GEL & EFB Batteries',
      footprint: '190 mm L x 100 mm W x 42 mm H',
      weightLbs: 3,
      warrantyYears: 2,
      rpm: 'Built-In Thermal Receipt Printer (Instant Printout)',
      arborOrSpindle: 'Reverse-Polarity Protected Heavy Copper Kelvin Clamps',
    },
    description: 'Workshop conductance battery, starter, and alternator analyzer with integrated thermal printer. Delivers a stamped customer test printout showing exact SOH (State of Health), SOC, CCA capacity, and alternator ripple within 5 seconds.',
    features: [
      'Integrated thermal printer issues professional battery & alternator health receipts for customers',
      'Tests both 12V passenger vehicles and 24V heavy commercial trucks/buses cleanly on vehicle',
      'Detects weak battery cells, failing starter draw, and bad alternator voltage regulators fast',
      'Reverse polarity and over-voltage safe up to 30V DC with backlit multi-line LCD screen'
    ],
    includedItems: [
      'HaoSail DY3015C Tester Unit with Built-In Thermal Printer',
      'Heavy-Duty Insulated Kelvin Copper Clamps Cable',
      '2 x Thermal Paper Rolls + Soft Carry Case'
    ]
  },

  // 86. Loaded 144-Piece 5-Drawer Mechanic Tool Trolley HaoSail TT-144 (45,000)
  {
    id: 'hs-tt-144-45k',
    sku: 'HS-TT144-SET',
    name: '144-Piece 5-Drawer Loaded Mechanic Tool Trolley HaoSail TT-144',
    subtitle: 'Rolling Workshop Cabinet Pre-Loaded with EVA Foam Trays of Sockets, Spanners & Pliers',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'workshop-storage',
    subCategoryLabel: 'Tool Storage & Cabinets',
    price: 45000,
    originalPrice: 54000,
    rating: 4.8,
    reviewsCount: 34,
    inStock: true,
    stockCount: 15,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: toolboxCartImg,
    specs: {
      motor: '144-Piece Chrome-Vanadium (Cr-V) Mechanic Tool Assortment',
      voltage: 'Manual Service Tooling',
      amperage: 'N/A',
      capacity: '5 Ball-Bearing Slide Drawers (4 Loaded EVA Foam Tool Trays)',
      footprint: '690 mm W x 460 mm D x 820 mm H',
      weightLbs: 118,
      warrantyYears: 3,
      rpm: 'Central Cylinder Key Lock + Anti-Tilt Single Drawer Latch',
      arborOrSpindle: '1/4", 3/8" & 1/2" Cr-V Socket Sets, Wrenches, Pliers & Drivers',
    },
    description: 'Ready-to-work 5-drawer rolling mechanic cabinet pre-stocked with 144 heat-treated Chrome Vanadium tools nested in high-density color-coded EVA foam organizers.',
    features: [
      'Includes 1/4", 3/8", and 1/2" ratchets, deep/shallow metric sockets (4–32 mm), and extension bars',
      'Full combination spanners (6–24 mm), circlip pliers, insulated screwdrivers, and T-handle hex keys',
      'EVA laser-cut trays reveal missing tools at a glance at the end of every shift',
      'Ball-bearing drawer glides, side steering handle, and 2 lockable heavy caster wheels'
    ],
    includedItems: [
      '5-Drawer HaoSail Blue Rolling Steel Cabinet',
      '144 Pieces in 4 Laser-Cut EVA Foam Trays',
      '2 Central Locking Keys'
    ]
  },

  // 87. Master 353-Piece Loaded 7-Drawer Tool Trolley HaoSail TT-353 (220,000)
  {
    id: 'hs-tt-353-220k',
    sku: 'HS-TT353-PRO',
    name: '353-Piece 7-Drawer Master Loaded Tool Trolley HaoSail TT-353',
    subtitle: 'Complete Fleet & Dealership Technician Workstation with 353 Pro Cr-V Tools & Side Locker',
    category: 'auto-maintenance',
    categoryLabel: 'Auto Maintenance & Garage',
    subCategory: 'workshop-storage',
    subCategoryLabel: 'Tool Storage & Cabinets',
    price: 220000,
    originalPrice: 248000,
    rating: 5.0,
    reviewsCount: 16,
    inStock: true,
    stockCount: 6,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: 'all',
    image: toolboxCartImg,
    specs: {
      motor: '353-Piece Master Cr-V & S2 Alloy Technician Kit',
      voltage: 'Manual & Impact-Rated Chrome-Moly Tooling',
      amperage: 'N/A',
      capacity: '7 Ball-Bearing Drawers + Lockable Side Cabinet (500 kg Load)',
      footprint: '840 mm W x 480 mm D x 960 mm H',
      weightLbs: 210,
      warrantyYears: 5,
      rpm: 'Dual-Action Quick-Release Ratchets + Torque & Impact Sockets',
      arborOrSpindle: '1/4", 3/8" & 1/2" Chrome + Impact Sockets, Torx, E-Torx & Files',
    },
    description: 'Dealership-grade 7-drawer technician station loaded with 353 industrial Chrome Vanadium and impact Chrome-Moly tools covering virtually every fastener on Japanese, European, and American vehicles.',
    features: [
      'Exhaustive 353-piece tool load across 6 full EVA foam trays plus deep lower power-tool drawer',
      'Includes impact sockets, E-Torx sockets, flare-nut brake wrenches, ratcheting spanners & torque punches',
      'Stainless steel recessed worktop with side paper-towel/can holder and lockable door compartment',
      'Heavy-duty 5-inch TPR locking swivel casters glide smoothly across epoxy bays'
    ],
    includedItems: [
      'HaoSail 7-Drawer Reinforced Heavy Tool Trolley',
      '353 Pieces Pro Mechanic Tools in 6 Full EVA Foam Trays',
      'Lockable Side Utility Compartment + Keys'
    ]
  },

  // ============================================================================
  // 2026 PRICELIST ADDITIONS — WORKSHOP, AIR & CLEANING (+12 items)
  // ============================================================================

  // 88. 1/2-Inch Pneumatic Twin-Hammer Impact Wrench Kit HaoSail IW-12 (30,000)
  {
    id: 'hs-iw-half-30k',
    sku: 'HS-IW12-KIT',
    name: '1/2-Inch Air Impact Wrench & Case Kit HaoSail IW-12 Twin-Hammer',
    subtitle: 'High-Torque 850 Nm Passenger & 4x4 Wheel Nut Impact Gun with 10 Cr-Mo Sockets',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'hand-power-tools',
    subCategoryLabel: 'Rotary Hammers & Air Tools',
    price: 30000,
    originalPrice: 36000,
    rating: 4.8,
    reviewsCount: 37,
    inStock: true,
    stockCount: 22,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfImpactWrenchImg,
    specs: {
      motor: 'Twin-Hammer Pneumatic Impact Mechanism',
      voltage: 'Compressed Air (6.3 Bar / 90 PSI)',
      amperage: 'N/A',
      capacity: '850 Nm Max Loosening Torque · 1/2" Square Drive',
      footprint: '190 mm Gun Length (Blow-Molded Carry Case)',
      weightLbs: 9,
      warrantyYears: 2,
      rpm: '7,500 RPM Free Speed · 4-Position Torque Regulator',
      arborOrSpindle: '1/2" Hog-Ring Retainer Anvil (10 Sockets: 9–27 mm)',
    },
    description: 'Compact high-torque 1/2-inch pneumatic twin-hammer impact wrench kit designed for passenger tyre bays, brake calipers, and suspension repairs.',
    features: [
      'Balanced twin-hammer clutch delivers rapid 850 Nm breakaway torque on seized wheel nuts',
      '3-forward torque presets and full-power reverse toggle switch',
      'Handle downward exhaust vents air safely away from technician face and dust',
      'Supplied in heavy blow-molded carry trunk with 10 impact sockets, extension & mini oiler'
    ],
    includedItems: [
      'HaoSail IW-12 1/2" Air Impact Wrench',
      '10 x Cr-Mo Impact Sockets (9, 10, 11, 13, 14, 17, 19, 22, 24, 27 mm)',
      '125mm Impact Extension Bar, Mini Inline Oiler & Oil Pot'
    ]
  },

  // 89. Heavy-Duty 1-Inch Truck Air Impact Wrench Kit HaoSail IW-25T (85,000)
  {
    id: 'hs-iw-1in-85k',
    sku: 'HS-IW25T-TRK',
    name: '1-Inch Heavy Truck Air Impact Wrench Kit HaoSail IW-25T (3,200 Nm)',
    subtitle: 'Long-Anvil Pinless Hammer Commercial Lorry Wheel Nut Impact Gun with Deep Sockets',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'hand-power-tools',
    subCategoryLabel: 'Rotary Hammers & Air Tools',
    price: 85000,
    originalPrice: 98000,
    rating: 4.9,
    reviewsCount: 25,
    inStock: true,
    stockCount: 10,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfImpactWrenchImg,
    specs: {
      motor: 'Heavy Pinless Hammer Commercial Air Drive',
      voltage: 'Compressed Air (8–10 Bar / 115–145 PSI)',
      amperage: 'N/A',
      capacity: '3,200 Nm Max Breakaway Torque · 1" Square Long Anvil (8")',
      footprint: '520 mm Overall Length (Carry Case)',
      weightLbs: 38,
      warrantyYears: 2,
      rpm: '3,900 RPM High-Inertia Truck Torque · 1/2" NPT Air Inlet',
      arborOrSpindle: '1" Square 8-Inch Extended Anvil (For Deep Dual Truck Wheels)',
    },
    description: 'Massive 3,200 Nm 1-inch extended-anvil pneumatic impact gun engineered specifically for loosening rusted Scania, Isuzu, Mercedes Actros, and Fuso commercial truck wheel studs.',
    features: [
      '8-inch extended anvil reaches straight into deep dual rear commercial rims without extra extensions',
      'Delivers crushing 3,200 Nm impact torque to crack seized 32 mm and 33 mm lug nuts',
      'Rugged auxiliary D-handle stabilizes two-handed positioning cleanly',
      'Housed in heavy carrying case with oversized heavy truck sockets (32 mm, 33 mm, 38 mm, 41 mm)'
    ],
    includedItems: [
      'HaoSail IW-25T 1-Inch Heavy Truck Air Impact Gun',
      'Cr-Mo Deep Truck Wheel Sockets (32, 33, 38, 41 mm)',
      '1/2" Quick Air Nipple, Hex Wrench & Blow-Molded Case'
    ]
  },

  // 90. Electric Belt-Drive Air Compressor 100L HaoSail AC-100E (80,000)
  {
    id: 'hs-ac-100e-80k',
    sku: 'HS-AC100E-ELE',
    name: 'Belt-Drive Air Compressor Machine HaoSail AC-100E (100L Electric)',
    subtitle: '3.0 HP Cast-Iron Twin-Cylinder 100-Litre Electric Compressor on 230V Single-Phase',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'air-compressors',
    subCategoryLabel: 'Silent & Belt Air Compressors',
    price: 80000,
    originalPrice: 92000,
    rating: 4.8,
    reviewsCount: 33,
    inStock: true,
    stockCount: 14,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: airCompressorImg,
    specs: {
      motor: '3.0 HP (2.2 kW) Pure Copper Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '13.0 Amps',
      capacity: '100-Litre Tank · 360 L/min (12.7 CFM) · 8–10 Bar Max',
      footprint: '1,050 mm L x 440 mm W x 840 mm H',
      weightLbs: 175,
      warrantyYears: 2,
      rpm: '1,050 RPM Slow-Speed Belt Driven Twin Cast Cylinders',
      arborOrSpindle: 'Dual Quick-Coupler Outlets + Auto Pressure Switch',
    },
    description: 'Dependable 100-litre belt-driven workshop air compressor powering spray guns, pneumatic tyre changers, upholstery staplers, and 1/2" air impact wrenches on standard 230V supply.',
    features: [
      'Twin cast-iron finned cylinders run cool and last significantly longer than direct-drive pumps',
      'Compact 100L footprint fits easily into paint shops, joineries, and fast-fit tyre kiosks',
      'Thermal motor overload reset and safety pop-off valve prevent tank overpressure',
      'Rear solid rubber wheels and front swivel castor simplify shop positioning'
    ],
    includedItems: [
      'HaoSail AC-100E 100L Electric Compressor',
      'Air Pressure Regulator with Dual Gauges & Couplers',
      'Wheel Kit & Initial Crankcase Oil'
    ]
  },

  // 91. Petrol Engine Mobile Air Compressor 100L HaoSail AC-100P (70,000)
  {
    id: 'hs-ac-100p-70k',
    sku: 'HS-AC100P-PET',
    name: 'Petrol Engine Mobile Air Compressor Machine HaoSail AC-100P (100L)',
    subtitle: '6.5 HP 4-Stroke OHV Engine Field Compressor for Roadside Truck Tyre Service (100L)',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'air-compressors',
    subCategoryLabel: 'Silent & Belt Air Compressors',
    price: 70000,
    originalPrice: 82000,
    rating: 4.8,
    reviewsCount: 28,
    inStock: true,
    stockCount: 16,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: airCompressorImg,
    specs: {
      motor: '6.5 HP 4-Stroke Commercial OHV Petrol Engine',
      voltage: 'Petrol Engine / Recoil Start (Off-Grid Ready)',
      amperage: 'N/A',
      capacity: '100-Litre Tank · 380 L/min Air Delivery · 10 Bar Max',
      footprint: '1,080 mm L x 450 mm W x 860 mm H',
      weightLbs: 185,
      warrantyYears: 2,
      rpm: 'Auto-Idle Pneumatic Engine Throttle Unloader Valve',
      arborOrSpindle: 'Dual Cast-Iron Belt-Driven Pump Head',
    },
    description: 'Off-grid 100-litre petrol air compressor built specifically for roadside puncture vans, quarry fleet maintenance pickups, and remote construction sites without grid electricity.',
    features: [
      'Auto-idle pneumatic unloader drops engine speed once tank reaches cut-out pressure, saving fuel',
      'Runs high-CFM 1-inch truck impact wrenches and inflates giant lorry tyres directly on the highway',
      'Heavy tubular pull handle and semi-pneumatic transport tyres fit neatly in pickup beds',
      '100L pressure reservoir maintains steady airflow between compressor load cycles'
    ],
    includedItems: [
      'HaoSail AC-100P 100L Petrol Compressor',
      'Engine Unloader Valve, Dual Couplers & Wheel Kit'
    ]
  },

  // 92. Industrial Belt-Drive Air Compressor 300L HaoSail AC-300 (150,000)
  {
    id: 'hs-ac-300e-150k',
    sku: 'HS-AC300-IND',
    name: 'Industrial Belt-Drive Air Compressor Machine HaoSail AC-300 (300L)',
    subtitle: '7.5 HP Three-Cylinder Two-Stage 300-Litre Workshop Compressor (400V / 3-Phase)',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'air-compressors',
    subCategoryLabel: 'Silent & Belt Air Compressors',
    price: 150000,
    originalPrice: 172000,
    rating: 4.9,
    reviewsCount: 22,
    inStock: true,
    stockCount: 8,
    freightTier: 'heavy-freight',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: airCompressorImg,
    specs: {
      motor: '7.5 HP (5.5 kW) Heavy 3-Phase Induction Motor',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '11.5 Amps',
      capacity: '300-Litre Tank · 900 L/min (31.8 CFM) · 12.5 Bar Max',
      footprint: '1,620 mm L x 560 mm W x 1,140 mm H',
      weightLbs: 420,
      warrantyYears: 3,
      rpm: '950 RPM Heavy Two-Stage W-3 Cylinder Cast Pump',
      arborOrSpindle: 'Dual Outlet Gate Valves + Magnetic Star-Delta Starter',
    },
    description: 'High-reserve 300-litre 3-phase workshop air compressor built to drive multi-bay tyre machines, pneumatic edge banders, sanders, and spray booths simultaneously.',
    features: [
      'Triple-cylinder W-configuration two-stage pump delivers massive 31.8 CFM continuous airflow',
      'Magnetic DOL/overload starter box protects motor windings against single-phasing surges',
      'Copper finned aftercooler manifolds drop compressed air temperature before entering the tank',
      'Massive 300L receiver minimizes motor start-stop cycles during peak workshop shifts'
    ],
    includedItems: [
      'HaoSail AC-300 300L Compressor Assembly',
      'Pre-Wired Magnetic Starter Control Box & Brass Drain Cock'
    ]
  },

  // 93. Heavy Commercial Belt-Drive Air Compressor 500L HaoSail AC-500 (200,000)
  {
    id: 'hs-ac-500e-200k',
    sku: 'HS-AC500-HVY',
    name: 'Heavy Commercial Air Compressor Machine HaoSail AC-500 (500L / 10 HP)',
    subtitle: '10 HP Two-Stage Industrial 500-Litre Central Plant Compressor for Factories & Spray Bays',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'air-compressors',
    subCategoryLabel: 'Silent & Belt Air Compressors',
    price: 200000,
    originalPrice: 230000,
    rating: 5.0,
    reviewsCount: 14,
    inStock: true,
    stockCount: 5,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: airCompressorImg,
    specs: {
      motor: '10.0 HP (7.5 kW) Continuous-Duty 3-Phase Motor',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '15.2 Amps',
      capacity: '500-Litre ASME Tank · 1,250 L/min (44 CFM) · 12.5 Bar',
      footprint: '1,980 mm L x 640 mm W x 1,280 mm H',
      weightLbs: 610,
      warrantyYears: 3,
      rpm: '880 RPM Low-Speed Industrial V-Four / W-Head Cast Pump',
      arborOrSpindle: '1-Inch Main Ring-Main Outlet Gate Valve + Pressure Relief',
    },
    description: 'Central plant 500-litre compressed air receiver and 10 HP pump built for automated cabinet factories, multi-lift service centers, and heavy sandblasting lines.',
    features: [
      'Generates 44 CFM high-pressure air suitable for pneumatic CNC routers, sandblasters & multiple paint guns',
      '500-litre thick-walled receiver tank stores huge reserve volume for ring-main factory piping',
      'Sight oil level window, intercooler safety valves, and heavy steel wire belt enclosure',
      'Supplied with star-delta industrial switchgear panel for smooth low-inrush starting'
    ],
    includedItems: [
      'HaoSail AC-500 500L Industrial Compressor Unit',
      'Industrial Star-Delta Contactor Control Panel & Vibration Feet'
    ]
  },

  // 94. Hydraulic Workshop H-Frame Press 30-Ton Heavy HaoSail SP-30 (90,000)
  {
    id: 'hs-sp-30t-90k',
    sku: 'HS-SP30-HYD',
    name: 'Hydraulic Workshop H-Frame Press Machine HaoSail SP-30 (30-Ton)',
    subtitle: 'Heavy Winch-Adjusted Floor Press with Dual-Speed Hand Pump, Winch Table & Gauge',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'hydraulic-presses',
    subCategoryLabel: 'Hydraulic Shop Presses',
    price: 90000,
    originalPrice: 105000,
    rating: 4.9,
    reviewsCount: 26,
    inStock: true,
    stockCount: 8,
    freightTier: 'heavy-freight',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: pdfHydraulicPress30tImg,
    specs: {
      motor: 'Dual-Speed Manual / Air-Assisted 30-Ton Hydraulic Ram',
      voltage: 'Manual & Optional Air-Hydraulic (8 Bar)',
      amperage: 'N/A',
      capacity: '30 Tonne (66,000 lbs) Pressing Force · 160 mm Ram Stroke',
      footprint: '820 mm W x 700 mm D x 1,820 mm H',
      weightLbs: 385,
      warrantyYears: 3,
      rpm: 'Hand-Winch Geared Workbed Elevation',
      arborOrSpindle: 'Sliding Horizontal Ram Carriage + Glycerin Tonnage Gauge',
    },
    description: 'Industrial 30-tonne hydraulic floor press engineered for heavy truck kingpins, tractor axle bearings, leaf spring bushings, and thick plate bending.',
    features: [
      'Built-in hand winch and steel cable let one mechanic raise or lower the heavy workbed effortlessly',
      'Dual-speed pump rapidly advances ram to workpiece before shifting to high-force pressing gear',
      'Horizontally sliding hydraulic cylinder carriage centers off-center shafts accurately',
      'Heavy-channel welded H-frame base with wide stabilizing feet and two massive steel V-blocks'
    ],
    includedItems: [
      'HaoSail SP-30 30-Ton Heavy Welded Frame with Winch Bed',
      'Sliding 30T Cylinder with Liquid-Filled Tonnage Gauge',
      'Pair of Heavy Machined V-Blocks & Operating Lever'
    ]
  },

  // 95. Commercial High-Pressure Car Wash Machine 1,400 PSI HaoSail CW-1400 (75,000)
  {
    id: 'hs-cw-1400-75k',
    sku: 'HS-CW1400-PRO',
    name: 'Commercial High-Pressure Car Wash Machine HaoSail CW-1400 (1,400 PSI)',
    subtitle: '2.2 kW 230V Single-Phase Brass Triplex Wash Station for Dedicated Auto Detailing Bays',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'pressure-washers',
    subCategoryLabel: 'High-Pressure Washers',
    price: 75000,
    originalPrice: 88000,
    rating: 4.8,
    reviewsCount: 31,
    inStock: true,
    stockCount: 14,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: electricPressureWasherImg,
    specs: {
      motor: '2.2 kW (3.0 HP) 1,450 RPM Low-Speed Copper Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '10.5 Amps',
      capacity: '1,400 PSI (100 Bar) Working Pressure · 12 L/min Continuous Flow',
      footprint: '640 mm L x 420 mm W x 580 mm H',
      weightLbs: 98,
      warrantyYears: 2,
      rpm: '1,450 RPM Brass-Manifold Ceramic Plunger Triplex Pump',
      arborOrSpindle: 'Adjustable Unloader Pressure Valve + Glycerin Gauge',
    },
    description: 'Safe, continuous-duty 1,400 PSI commercial electric car wash machine calibrated for busy car wash bays—strong enough to blast mud from chassis arches without peeling car paint.',
    features: [
      'Low-RPM 1,450 RPM induction motor eliminates brush wear and runs quiet all day',
      'Forged brass triplex pump with solid ceramic plungers resists sandy Nairobi/upcountry water',
      'Self-priming inlet draws directly from overhead or ground water storage drums',
      'Supplied with 10m steel-braided high-pressure hose, trigger lance, and 4 quick-nozzles'
    ],
    includedItems: [
      'HaoSail CW-1400 Electric Triplex Car Washer on Trolley',
      '10m High-Pressure Steel Wire Hose & Industrial Spray Gun',
      'Suction Inlet Hose with Brass Foot Strainer & 4 Nozzles'
    ]
  },

  // 96. Heavy Commercial Car Wash Machine 1,450 PSI HaoSail CW-1450 (85,000)
  {
    id: 'hs-cw-1450-85k',
    sku: 'HS-CW1450-HVY',
    name: 'Heavy Commercial Car Wash Machine HaoSail CW-1450 (1,450 PSI / Stainless)',
    subtitle: '3.0 kW Stainless-Cowl Triplex Detailing & Underbody Cleaner with Total-Stop System',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'pressure-washers',
    subCategoryLabel: 'High-Pressure Washers',
    price: 85000,
    originalPrice: 98000,
    rating: 4.9,
    reviewsCount: 25,
    inStock: true,
    stockCount: 11,
    freightTier: 'freight-ltl',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: electricPressureWasherImg,
    specs: {
      motor: '3.0 kW (4.0 HP) 4-Pole Low-Speed Induction Motor',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '13.5 Amps',
      capacity: '1,450 PSI (100–110 Bar) · 14 L/min High-Volume Flow',
      footprint: '700 mm L x 440 mm W x 620 mm H',
      weightLbs: 116,
      warrantyYears: 3,
      rpm: '1,450 RPM Auto-Stop Industrial Triplex Ceramic Pump',
      arborOrSpindle: '304 Stainless Splash Hood + Thermal Relief Valve',
    },
    description: 'High-flow 14 L/min stainless-cowled commercial car wash unit engineered for dual-bay executive detailing centers and taxi/matatu wash stations.',
    features: [
      'Auto Total-Stop System (TSS) shuts down the motor instantly when the trigger gun is released',
      '304 stainless steel splash shroud shields motor & electrics from wash bay spray',
      'High 14 L/min rinse flow washes foam and red murram off 4x4 tires twice as fast',
      'Heavy-duty Italian-pattern unloader valve with built-in detergent injector'
    ],
    includedItems: [
      'HaoSail CW-1450 Heavy Car Wash Unit with Stainless Shroud',
      '10m Braided Hose, Extended Steel Lance & Snow-Foam Bottle',
      'Inlet Water Suction Line with Mesh Pre-Filter'
    ]
  },

  // 97. Single-Motor Stainless Wet & Dry Vacuum Cleaner HaoSail WD-60S (40,000)
  {
    id: 'hs-vac-40k-sgl',
    sku: 'HS-WD60S-VAC',
    name: 'Single-Motor Wet & Dry Vacuum Cleaner HaoSail WD-60S (60L Stainless)',
    subtitle: '2,000W Commercial Stainless Car-Wash & Workshop Vacuum with Tipping Cradle',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'cleaning-vacuums',
    subCategoryLabel: 'Industrial Vacuums & Wash',
    price: 40000,
    originalPrice: 48000,
    rating: 4.8,
    reviewsCount: 41,
    inStock: true,
    stockCount: 22,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'corded-230v',
    image: pdfVacSingleMotorImg,
    specs: {
      motor: 'Single 2,000W High-Suction Bypass Copper Turbine',
      voltage: '230V / 1-Phase / 50Hz',
      amperage: '9.0 Amps',
      capacity: '60-Litre 304 Stainless Drum · 210 mbar Suction',
      footprint: '520 mm x 500 mm x 920 mm H',
      weightLbs: 44,
      warrantyYears: 2,
      rpm: 'High-Velocity Bypass Cooling Motor',
      dustPortSize: '40 mm Flexible Vacuum Hose + Metal Extension Tubes',
    },
    description: 'Economical single-motor 60-litre stainless steel wet & dry vacuum cleaner tailored for car washes, office cleaning crews, and compact woodshops.',
    features: [
      'Rugged dent-resistant stainless steel barrel mounted on a 4-wheel easy-roll trolley',
      'Single-motor bypass turbine pulls upholstery moisture, sand, and gravel cleanly',
      'Washable cloth dust filter bag avoids expensive paper replacement costs',
      'Complete with carpet brush, wet squeegee nozzle, round duster & crevice wand'
    ],
    includedItems: [
      'HaoSail WD-60S Single-Motor 60L Vacuum Cleaner',
      '2.5m Hose, Dual Chrome Extension Wands & 4 Floor/Auto Nozzles',
      'Washable Cloth Filter Assembly'
    ]
  },

  // 98. Pneumatic Foam Generator 70L (Heavy Polymer Tank) HaoSail FM-500P (45,000)
  {
    id: 'hs-fm-pls-45k',
    sku: 'HS-FM500P-PLS',
    name: 'Pneumatic Car Wash Foam Generator HaoSail FM-500P (70L Polymer)',
    subtitle: 'Corrosion-Proof Thick-Wall Polymer Pressure Foam Tank with Brass Air Regulator',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'cleaning-vacuums',
    subCategoryLabel: 'Industrial Vacuums & Wash',
    price: 45000,
    originalPrice: 54000,
    rating: 4.8,
    reviewsCount: 19,
    inStock: true,
    stockCount: 15,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: foamMachineImg,
    specs: {
      motor: 'Pneumatic Foam Mixer & Regulator Manifold',
      voltage: 'Compressed Air (2–4 Bar Operating)',
      amperage: 'N/A',
      capacity: '70-Litre Seamless High-Density Polymer Vessel',
      footprint: '420 mm Dia x 880 mm H',
      weightLbs: 38,
      warrantyYears: 2,
      rpm: 'Micro-Bubble Foam Valve with Pressure Safety Relief',
      dustPortSize: '10-Metre Flexible Chemical Delivery Hose + Fan Lance',
    },
    description: 'Acid- and alkaline-resistant seamless polymer 70L car wash snow-foam machine. Eliminates tank seam corrosion when running strong wheel degreasers or coastal borehole water.',
    features: [
      'Heavy-wall roto-molded polyethylene vessel never rusts with harsh traffic film removers',
      'Calibrated brass air/liquid mixing dial tunes thick shaving-cream snow foam cleanly',
      'Built-in pressure gauge and automatic pop-off safety valve cap at 4 Bar',
      'Wide screw filler mouth with integrated funnel rim prevents detergent spills'
    ],
    includedItems: [
      'HaoSail FM-500P 70L Polymer Foam Vessel on Wheeled Chassis',
      '10m Foam Hose, Gun & Stainless Spray Wand'
    ]
  },

  // 99. Pneumatic Foam Generator 70L (Painted Steel Tank) HaoSail FM-500M (40,000)
  {
    id: 'hs-fm-mtl-40k',
    sku: 'HS-FM500M-MTL',
    name: 'Pneumatic Car Wash Foam Generator HaoSail FM-500M (70L Painted Steel)',
    subtitle: 'Heavy Powder-Coated Carbon Steel Air Foam Tank with 10m Hose & Gauge',
    category: 'workshop-tools',
    categoryLabel: 'Workshop & Tools',
    subCategory: 'cleaning-vacuums',
    subCategoryLabel: 'Industrial Vacuums & Wash',
    price: 40000,
    originalPrice: 48000,
    rating: 4.7,
    reviewsCount: 28,
    inStock: true,
    stockCount: 18,
    freightTier: 'standard-ground',
    isFreeFreight: false,
    isNewArrival: true,
    powerSource: 'all',
    image: foamMachineImg,
    specs: {
      motor: 'Pneumatic Pressurized Foam Agitation Tank',
      voltage: 'Compressed Air (2–4 Bar)',
      amperage: 'N/A',
      capacity: '70-Litre Epoxied Carbon Steel Drum',
      footprint: '410 mm Dia x 880 mm H',
      weightLbs: 48,
      warrantyYears: 2,
      rpm: 'Dual Mixing Valves + External Sight Level Tube',
      dustPortSize: '10m PU Foam Hose + Wide-Fan Detergent Lance',
    },
    description: 'Value-engineered 70L powder-coated steel pneumatic snow-foam machine for commercial car washes seeking fast ROI with thick shampoo foam coverage.',
    features: [
      'Heavy-gauge welded mild steel pressure vessel finished in signature protective coating',
      'Clear external sight-glass tube shows remaining detergent/water mix at a glance',
      'Dual needle valves adjust foam wetness from thick dry snow foam to wet rinse soap',
      'Bottom brass drain valve allows fast tank flushing between shampoo refills'
    ],
    includedItems: [
      'HaoSail FM-500M 70L Painted Steel Foam Tank',
      '10m Reinforced Hose & Foam Applicator Wand'
    ]
  },

  // ============================================================================
  // 2026 PRICELIST ADDITIONS — WOODWORKING MACHINERY (+4 items)
  // ============================================================================

  // 100. Large 16-Inch Multi-Functional Woodworking Machine HaoSail ML-400 (260,000)
  {
    id: 'hs-cw-16in-260k',
    sku: 'HS-ML400-16IN',
    name: 'Large 16-Inch Multi-Function Woodworking Machine HaoSail ML-400',
    subtitle: '400mm Heavy Cast-Iron Jointer, Thicknesser, Circular Saw, Shaper & Slot Mortiser',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'cnc-shaping',
    subCategoryLabel: 'CNC, Combo & Shapers',
    price: 260000,
    originalPrice: 295000,
    rating: 4.9,
    reviewsCount: 18,
    inStock: true,
    stockCount: 5,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfMultifunctionWood16inImg,
    specs: {
      motor: '4.0 kW (5.5 HP) Heavy Industrial Copper Motor',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '9.5 Amps',
      capacity: '400 mm (16") Planing & Thicknessing · 300 mm Saw · 120 mm Depth',
      footprint: '1,680 mm L x 1,380 mm W x 980 mm H',
      weightLbs: 780,
      dustPortSize: '100 mm Dual Shavings & Saw Extraction Port',
      warrantyYears: 3,
      rpm: '3,800 RPM 3-Knife HSS Cutterblock + Saw Spindle',
      arborOrSpindle: '400 mm Wide Cutterhead + Tenoning & Slot Mortising Chuck',
    },
    description: 'Extra-wide 16-inch multi-functional universal woodworker stepping up from compact 12" combos. Built for high-output door makers, solid-timber furniture shops, and cypress/mvule slab sizing.',
    features: [
      'Full 400 mm (16-inch) wide surfacing and thicknessing capacity handles wide door stiles & boards',
      'Massive precision-planed cast-iron tables dampen heavy hardwood cutting vibration',
      'Combines jointer, auto-feed thicknesser, 12" rip/crosscut saw, moulding shaper & slot mortiser',
      'Side X-Y lever mortising chuck drills clean door lock & bed tenon pockets quickly'
    ],
    includedItems: [
      'HaoSail ML-400 16-Inch Universal Woodworking Machine',
      'Side Cast-Iron Mortising Table & Chuck',
      '300 mm TCT Saw Blade & 3 Pre-Set 400mm HSS Planer Knives',
      'Rip Fence, Bevel Fence & Tenoning Slide'
    ]
  },

  // 101. Heavy Cast-Iron Woodworking Surface Planer (Jointer) HaoSail WP-400 (280,000)
  {
    id: 'hs-wp-280k',
    sku: 'HS-WP400-PLN',
    name: 'Heavy Cast-Iron Surface Wood Planer (Jointer) HaoSail WP-400 (16")',
    subtitle: 'Dedicated 400mm Extended-Bed Precision Straightening Jointer with 5.5 HP Motor',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'planers-thicknessers',
    subCategoryLabel: 'Planers & Wide-Belt Sanders',
    price: 280000,
    originalPrice: 315000,
    rating: 4.9,
    reviewsCount: 15,
    inStock: true,
    stockCount: 4,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfWoodPlanerStandaloneImg,
    specs: {
      motor: '4.0 kW (5.5 HP) Continuous Duty Induction Motor',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '9.2 Amps',
      capacity: '400 mm (16") Planing Width · 2,200 mm Total Cast-Iron Bed',
      footprint: '2,200 mm L x 780 mm W x 920 mm H',
      weightLbs: 920,
      dustPortSize: '120 mm Under-Head Shavings Exhaust Chute',
      warrantyYears: 5,
      rpm: '4,800 RPM Balanced 4-Knife Steel Cutterblock',
      arborOrSpindle: 'Precision Ground Parallelograms with Knife-Setting Gauge',
    },
    description: 'Dedicated long-bed cast-iron surface jointer/planer designed for flattening bowed, cupped, and twisted long solid timber planks before thicknessing and glue-up.',
    features: [
      '2.2-metre ultra-long precision ground cast-iron bed trues crooked 8-foot door stiles effortlessly',
      'Heavy-duty cast-iron centre-mounted tilting fence locks rigidly at 90° and 45°',
      '4-knife cutterhead runs smooth on dual V-belts for ripple-free glue-ready edges',
      'Quick-lever infeed bed depth adjustment with integrated rabbetting ledge'
    ],
    includedItems: [
      'HaoSail WP-400 16-Inch Heavy Cast-Iron Planer',
      '4 Pre-Installed HSS Knives & Spring-Loaded Cutterhead Guard',
      'Cast-Iron Tilting Fence & Push Blocks'
    ]
  },

  // 102. Automatic Edge Banding Machine HaoSail MF362 (1,200,000)
  {
    id: 'hs-eb-mf362-1200k',
    sku: 'HS-MF362-EGB',
    name: 'Automatic Edge Banding Machine HaoSail MF362 High-Speed (6-Function)',
    subtitle: 'Compact Production Linear Edge Bander: Gluing, End Cut, Rough/Fine Trim, Scrape & Buff',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'sheet-panel',
    subCategoryLabel: 'Panel Saws & Edge Banders',
    price: 1200000,
    originalPrice: 1350000,
    rating: 4.9,
    reviewsCount: 16,
    inStock: true,
    stockCount: 3,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isPopular: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfEdgeBanderMfImg,
    specs: {
      motor: '7.5 kW Total Connected Power (+ 6–8 Bar Compressed Air)',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '18.0 Amps',
      capacity: 'Panel Thickness: 10–55 mm · Tape: 0.4–3.0 mm · Feed: 15 m/min',
      footprint: '3,650 mm L x 980 mm W x 1,480 mm H',
      weightLbs: 2250,
      dustPortSize: 'Dual 100 mm Overhead Extraction Ports',
      warrantyYears: 5,
      rpm: '12,000 RPM High-Frequency Trimming Spindles',
      arborOrSpindle: 'Teflon Glue Pot + Pneumatic Dual Saw End-Cutters + Buffers',
    },
    description: 'High-efficiency MF362 automatic linear edge bander bridging medium cabinetry shops into high-volume automated melamine and MDF edge finishing at a sharper capital price.',
    features: [
      'Full 6-station conveyor sequence: gluing, pressing, double-rail end cutting, fine radius trimming, scraping & cloth buffing',
      'Digital PID temperature controller holds EVA hot-melt pot cleanly at 180°C–200°C',
      'High-frequency 200Hz motors spin trimmers at 12,000 RPM for mirror-clean 2mm PVC corners',
      'Extendable side board-support rail stabilizes full 8x4 wardrobe panels cleanly'
    ],
    includedItems: [
      'HaoSail MF362 Automatic Edge Bander Main Body',
      'Coil Feed Carousel & Extendable Panel Roller Outrigger',
      'Spare Carbide Trimming Inserts & EVA Hot-Melt Starter Bag'
    ]
  },

  // 103. Automatic Edge Banding Machine HaoSail XZF450 (1,200,000)
  {
    id: 'hs-eb-xzf450-1200k',
    sku: 'HS-XZF450-EGB',
    name: 'Automatic Edge Banding Machine HaoSail XZF450 PLC Edition',
    subtitle: 'Heavy Industrial PLC Touchscreen Edge Bander with Flush-Trimming, Scraping & Buffing',
    category: 'woodworking',
    categoryLabel: 'Woodworking Machinery',
    subCategory: 'sheet-panel',
    subCategoryLabel: 'Panel Saws & Edge Banders',
    price: 1200000,
    originalPrice: 1350000,
    rating: 4.9,
    reviewsCount: 14,
    inStock: true,
    stockCount: 2,
    freightTier: 'heavy-freight',
    isFreeFreight: true,
    isNewArrival: true,
    powerSource: '3-phase-400v',
    image: pdfEdgeBanderMfImg,
    specs: {
      motor: '8.2 kW Heavy Connected Power (PLC Servo Control)',
      voltage: '400V / 3-Phase / 50Hz',
      amperage: '19.5 Amps',
      capacity: 'Panel Thickness: 10–60 mm · Tape: 0.4–3.0 mm · Feed: 12–18 m/min',
      footprint: '3,850 mm L x 1,020 mm W x 1,520 mm H',
      weightLbs: 2420,
      dustPortSize: 'Centralized 100 mm Twin Dust Collector Manifold',
      warrantyYears: 5,
      rpm: '12,000 RPM High-Frequency End-Cut & Radius Trim Spindles',
      arborOrSpindle: 'PLC Smart Control Panel + 4-Roller Pressure Beam',
    },
    description: 'Commercial PLC-controlled XZF450 automatic edge banding line engineered for modular office furniture manufacturers, kitchen contractors, and interior fit-out workshops.',
    features: [
      'Full-color PLC touchscreen independently toggles glue pot standby, end-trimming, scraping & buffing',
      '4-roller heavy pneumatic pressure zone drives thick 2mm ABS/PVC edge bands flush against chipboard',
      'Heavy-chain track conveyor pads prevent scratching high-gloss acrylic & matte doors',
      'Automated encoder spacing guarantees crisp front & trailing snip alignment'
    ],
    includedItems: [
      'HaoSail XZF450 PLC Automatic Edge Bander',
      'Full Coiled Tape Tray, Outrigger Support & Tooling Kit'
    ]
  }
];
