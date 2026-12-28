// Exercise library, workout templates, and realistic demo seed generator

export const MUSCLE_GROUPS = [
  'All',
  'Chest',
  'Back',
  'Legs',
  'Shoulders',
  'Arms',
  'Core',
  'Cardio',
  'Mobility',
];

export const EQUIPMENT_TYPES = [
  'All',
  'Barbell',
  'Dumbbell',
  'Bodyweight',
  'Cable',
  'Machine',
  'Kettlebell',
];

export const EXERCISES = [
  {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    muscle: 'Chest',
    secondary: ['Shoulders', 'Arms'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    cues: [
      'Retract and depress shoulder blades into the bench before unracking.',
      'Grip slightly wider than shoulder width and keep wrists stacked over elbows.',
      'Lower the bar under control to mid-chest with elbows tucked ~45 degrees.',
      'Drive through your feet and press up slightly back toward the rack.',
    ],
    keepInMind: [
      'Avoid flaring elbows straight out to 90° — it increases shoulder joint stress.',
      'Keep your glutes glued to the bench and feet flat for stable leg drive.',
      'Inhale and brace on the way down; exhale as you push past the sticking point.',
      'Use safety pins or a spotter when training near failure.',
    ],
    musclesWorked: {
          "primary": [
                "Chest (Pectoralis Major — mid & lower pecs)"
          ],
          "secondary": [
                "Front Shoulders (Anterior Deltoids)",
                "Triceps (Back of upper arms)"
          ],
          "stabilizers": [
                "Upper Back & Shoulder Blades",
                "Core & Abs",
                "Glutes & Quads (leg drive)"
          ],
          "impact": "Builds overall chest thickness, horizontal pushing strength, and strong triceps lockout power.",
          "callouts": [
                {
                      "part": "chest",
                      "label": "Chest",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Front Delts",
                      "tier": "secondary"
                },
                {
                      "part": "upperArm",
                      "label": "Triceps",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Elbow Tuck (Arm-to-Torso)",
                "target": "45°–60°",
                "goodEffect": "Maximizes chest fiber stretch and keeps shoulder joint centered safely.",
                "wrongEffect": "Flaring to 90° strains the front rotator cuff and steals power from the pecs."
          },
          {
                "joint": "Bottom Elbow Angle",
                "target": "75°–90°",
                "goodEffect": "Reaches full chest depth so pecs load strongly before driving up.",
                "wrongEffect": "Stopping too high cuts chest growth; excessive flare twists the wrists."
          },
          {
                "joint": "Wrist & Forearm Stack",
                "target": "90° (vertical)",
                "goodEffect": "Transfers leg and chest force directly into the barbell with zero leak.",
                "wrongEffect": "Bent-back wrists waste strength and cause wrist joint pain."
          }
    ],
    defaultSets: 4,
    defaultReps: 8,
    defaultWeightKg: 60,
  },
  {
    id: 'incline-db-press',
    name: 'Incline Dumbbell Press',
    muscle: 'Chest',
    secondary: ['Shoulders', 'Arms'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    cues: [
      'Set the bench to 30 degrees to emphasize the upper chest without excessive front-delt takeover.',
      'Keep your lower back lightly arched and feet planted flat.',
      'Lower dumbbells until upper arms reach just below torso level, then press smoothly to lockout.',
    ],
    keepInMind: [
      'Do not set the bench too steep (60°+) — that turns it into a shoulder press.',
      'Stop just shy of clanking the dumbbells at the top to preserve chest tension.',
      'Kick the weights up with your thighs when getting into position to protect your shoulders.',
    ],
    musclesWorked: {
          "primary": [
                "Upper Chest (Clavicular Pectoralis)"
          ],
          "secondary": [
                "Front Shoulders (Anterior Deltoids)",
                "Triceps (Back of upper arms)"
          ],
          "stabilizers": [
                "Rotator Cuff & Shoulder Blades",
                "Core & Lower Back"
          ],
          "impact": "Targets the upper chest shelf while balancing left/right strength independently with dumbbells.",
          "callouts": [
                {
                      "part": "chest",
                      "label": "Upper Chest",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Front Delts",
                      "tier": "secondary"
                },
                {
                      "part": "upperArm",
                      "label": "Triceps",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Bench Incline Angle",
                "target": "30°",
                "goodEffect": "Targets the upper chest shelf (clavicular pecs) directly.",
                "wrongEffect": "Going to 60°+ turns the lift into a front-shoulder press instead of chest."
          },
          {
                "joint": "Elbow Tuck Angle",
                "target": "45°",
                "goodEffect": "Allows a deep, pain-free upper-pec stretch at the bottom.",
                "wrongEffect": "Flared elbows pinch the shoulder tendon at heavy dumbbell loads."
          }
    ],
    defaultSets: 3,
    defaultReps: 10,
    defaultWeightKg: 22,
  },
  {
    id: 'push-ups',
    name: 'Tempo Push-Ups',
    muscle: 'Chest',
    secondary: ['Core', 'Arms'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    cues: [
      'Hold a rigid plank line from head to heels — squeeze glutes and brace abs.',
      'Take 2 full seconds lowering your chest toward the floor.',
      'Press powerfully away and protract shoulder blades briefly at the top.',
    ],
    keepInMind: [
      'Do not let your hips sag or lower back arch — scale to incline hands if needed.',
      'Keep your neck neutral by looking slightly ahead of your fingertips.',
      'Tuck elbows to ~45° rather than letting them flare straight out to the sides.',
    ],
    musclesWorked: {
          "primary": [
                "Chest (Pectoralis Major)"
          ],
          "secondary": [
                "Triceps (Back of upper arms)",
                "Front Shoulders",
                "Core & Abs"
          ],
          "stabilizers": [
                "Glutes & Hip Flexors",
                "Serratus Anterior (rib cage)",
                "Quads"
          ],
          "impact": "Strengthens the entire pushing chain and core stability anywhere using just bodyweight.",
          "callouts": [
                {
                      "part": "chest",
                      "label": "Chest",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Triceps",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Body Alignment (Head–Hip–Ankle)",
                "target": "180° (straight line)",
                "goodEffect": "Locks abs, glutes, and ribs together for total pushing stability.",
                "wrongEffect": "Sagging hips (<165°) overloads the lower back; piked hips reduce chest load."
          },
          {
                "joint": "Elbow Tuck Angle",
                "target": "40°–45°",
                "goodEffect": "Loads chest and triceps smoothly while protecting the shoulders.",
                "wrongEffect": "90° flare creates shoulder impingement and wrist soreness."
          }
    ],
    defaultSets: 3,
    defaultReps: 15,
    defaultWeightKg: 0,
  },
  {
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly',
    muscle: 'Chest',
    secondary: ['Shoulders'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    cues: [
      'Step forward with a staggered stance for stability and maintain a slight bend in the elbows.',
      'Sweep hands in a wide arc until they meet at sternum level.',
      'Pause 1 second at peak contraction, then control the stretch back.',
    ],
    keepInMind: [
      'Keep the elbow angle fixed — avoid turning the fly into a chest press.',
      'Keep shoulders packed down away from your ears throughout the arc.',
      'Use lighter weight you can control smoothly on the stretch without shoulder pinch.',
    ],
    musclesWorked: {
          "primary": [
                "Chest (Inner & Mid Pectorals)"
          ],
          "secondary": [
                "Front Shoulders (Anterior Deltoids)"
          ],
          "stabilizers": [
                "Biceps (isometric elbow bend)",
                "Core & Staggered Legs"
          ],
          "impact": "Keeps constant tension across the pecs from deep stretch to full center squeeze.",
          "callouts": [
                {
                      "part": "chest",
                      "label": "Mid & Inner Chest",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Front Delts",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Elbow Soft-Bend Angle",
                "target": "150°–160° (fixed)",
                "goodEffect": "Keeps the movement a pure chest fly with maximum inner-pec squeeze.",
                "wrongEffect": "Bending past 120° turns it into a chest press and shifts tension to triceps."
          },
          {
                "joint": "Torso Forward Lean",
                "target": "15°–20°",
                "goodEffect": "Aligns cable pull cleanly against pec fibers for constant resistance.",
                "wrongEffect": "Standing completely upright lets the cable yank you backward."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 12,
  },
  {
    id: 'pull-ups',
    name: 'Pull-Ups',
    muscle: 'Back',
    secondary: ['Arms', 'Core'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    cues: [
      'Start from an active dead hang with ribs tucked down.',
      'Initiate by pulling shoulder blades down and driving elbows toward your pockets.',
      'Clear your chin above the bar without craning your neck, then lower fully.',
    ],
    keepInMind: [
      'Avoid kipping, swinging your legs, or cutting reps short at the bottom.',
      'Exhale as you pull up; inhale calmly as you lower back to full extension.',
      'Use a resistance band or assisted machine to build strict reps cleanly.',
    ],
    musclesWorked: {
          "primary": [
                "Lats / Outer Back (Latissimus Dorsi)",
                "Upper & Mid Back (Rhomboids, Traps)"
          ],
          "secondary": [
                "Biceps (Front of upper arms)",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Core & Abs",
                "Rear Shoulders"
          ],
          "impact": "Builds a wide, strong V-taper back, impressive grip strength, and relative bodyweight power.",
          "callouts": [
                {
                      "part": "back",
                      "label": "Lats & Upper Back",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Biceps",
                      "tier": "secondary"
                },
                {
                      "part": "forearm",
                      "label": "Forearms / Grip",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Top Elbow Flexion",
                "target": "45°–60°",
                "goodEffect": "Brings upper chest/chin over the bar for complete lat contraction.",
                "wrongEffect": "Stopping at 90° misses peak back activation and strength gains."
          },
          {
                "joint": "Bottom Dead-Hang Extension",
                "target": "170°–180°",
                "goodEffect": "Stretches the lats fully and builds stronger connective tissue.",
                "wrongEffect": "Half-reps cut muscle recruitment and stall progress."
          }
    ],
    defaultSets: 4,
    defaultReps: 8,
    defaultWeightKg: 0,
  },
  {
    id: 'barbell-row',
    name: 'Bent-Over Barbell Row',
    muscle: 'Back',
    secondary: ['Legs', 'Arms'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    cues: [
      'Hinge at the hips with a flat back angled roughly 45 degrees.',
      'Pull the bar toward your lower ribs / belly button while keeping shoulders away from ears.',
      'Avoid bouncing or using excessive momentum on the return.',
    ],
    keepInMind: [
      'Maintain a braced, neutral spine — stop the set if your lower back starts rounding.',
      'Keep torso angle consistent instead of standing upright on every pull.',
      'Think about driving your elbows behind your torso, not just pulling with biceps.',
    ],
    musclesWorked: {
          "primary": [
                "Mid & Upper Back (Rhomboids, Traps, Lats)"
          ],
          "secondary": [
                "Biceps",
                "Rear Shoulders",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Lower Back (Erector Spinae)",
                "Hamstrings & Glutes",
                "Core & Abs"
          ],
          "impact": "Thickens the entire back while strengthening the hip hinge and spinal stability.",
          "callouts": [
                {
                      "part": "back",
                      "label": "Mid Back & Lats",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Biceps",
                      "tier": "secondary"
                },
                {
                      "part": "thigh",
                      "label": "Hamstrings",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Torso Hinge Angle",
                "target": "45° forward",
                "goodEffect": "Balances lat/mid-back pull cleanly against gravity without lower-back burnout.",
                "wrongEffect": "Standing too upright (70°+) turns it into a shrug; rounding strains lumbar discs."
          },
          {
                "joint": "Peak Elbow Angle",
                "target": "70°–90°",
                "goodEffect": "Brings elbows past the torso for thick rhomboid and trap squeeze.",
                "wrongEffect": "Heaving upright with momentum takes tension straight off the back."
          }
    ],
    defaultSets: 4,
    defaultReps: 8,
    defaultWeightKg: 55,
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscle: 'Back',
    secondary: ['Arms'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    cues: [
      'Grip slightly outside shoulder width and anchor knees securely beneath the pad.',
      'Lean back only 10–15 degrees and pull the bar to your upper chest.',
      'Control the eccentric all the way to full overhead extension.',
    ],
    keepInMind: [
      'Never pull the bar behind your neck — it adds unnecessary shoulder impingement risk.',
      'Avoid swinging far backward to heave heavy stacks with momentum.',
      'Pause briefly at chest level and squeeze your shoulder blades down and together.',
    ],
    musclesWorked: {
          "primary": [
                "Lats / Side Back (Latissimus Dorsi)"
          ],
          "secondary": [
                "Upper Back (Teres Major & Rhomboids)",
                "Biceps",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Core & Abs",
                "Rear Shoulders"
          ],
          "impact": "Isolates back width cleanly with controlled weight — great for building up toward pull-ups.",
          "callouts": [
                {
                      "part": "back",
                      "label": "Lats",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Biceps",
                      "tier": "secondary"
                },
                {
                      "part": "forearm",
                      "label": "Grip",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Torso Lean Back",
                "target": "10°–15°",
                "goodEffect": "Opens a straight vertical path to pull directly into the upper chest.",
                "wrongEffect": "Leaning back 35°+ turns it into a seated row with too much momentum."
          },
          {
                "joint": "Bottom Elbow Angle",
                "target": "60°–80°",
                "goodEffect": "Fully shortens the lats while keeping shoulders depressed away from ears.",
                "wrongEffect": "Pulling behind the neck stresses the shoulder capsule unnecessarily."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 45,
  },
  {
    id: 'single-arm-db-row',
    name: 'Single-Arm Dumbbell Row',
    muscle: 'Back',
    secondary: ['Core', 'Arms'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    cues: [
      'Square your hips and shoulders parallel to the floor with a neutral spine.',
      'Drive the dumbbell back in a gentle J-curve toward your hip.',
      'Pause at the top and let your shoulder blade protract smoothly at the bottom.',
    ],
    keepInMind: [
      'Avoid twisting your torso open just to lift extra weight.',
      'Keep your supporting shoulder strong — do not collapse into the bench.',
      'Train your weaker side first and match those reps on the stronger side.',
    ],
    musclesWorked: {
          "primary": [
                "Lats & Mid Back (one side at a time)"
          ],
          "secondary": [
                "Rear Shoulders",
                "Biceps",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Obliques & Core (anti-rotation)",
                "Glutes & Supporting Shoulder"
          ],
          "impact": "Fixes side-to-side back imbalances while forcing your core to resist twisting.",
          "callouts": [
                {
                      "part": "back",
                      "label": "Lats & Mid Back",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Biceps",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Obliques / Core",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Torso Parallel Angle",
                "target": "10°–20° above flat",
                "goodEffect": "Maximizes gravity resistance directly across one lat at a time.",
                "wrongEffect": "Twisting the chest open steals work from the lats and irritates the spine."
          },
          {
                "joint": "Row Path & Elbow Angle",
                "target": "80°–90° toward hip",
                "goodEffect": "Biases the lower lats cleanly without shrugging the upper trap.",
                "wrongEffect": "Pulling straight up to the chest overworks biceps and rear delt only."
          }
    ],
    defaultSets: 3,
    defaultReps: 10,
    defaultWeightKg: 24,
  },
  {
    id: 'back-squat',
    name: 'Barbell Back Squat',
    muscle: 'Legs',
    secondary: ['Core'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    cues: [
      'Take a full 360-degree breath into your midsection before descending.',
      'Sit between your hips while tracking knees in line with your toes.',
      'Maintain midfoot pressure and drive hips and chest up together.',
    ],
    keepInMind: [
      'Do not let knees cave inward on the way up — actively push them slightly outward.',
      'Keep heels firmly grounded; use elevated plates or lifting shoes if ankle mobility is tight.',
      'Avoid excessive lower-back rounding ("butt wink") at the bottom; adjust depth to stay neutral.',
    ],
    musclesWorked: {
          "primary": [
                "Quads (Front of thighs)",
                "Glutes (Hips & Butt)"
          ],
          "secondary": [
                "Hamstrings (Back of thighs)",
                "Adductors (Inner thighs)",
                "Calves"
          ],
          "stabilizers": [
                "Lower Back & Spine",
                "Core & Abs",
                "Upper Back (bar shelf)"
          ],
          "impact": "The king lower-body lift for building strong legs, powerful glutes, and total-body strength.",
          "callouts": [
                {
                      "part": "thigh",
                      "label": "Quads & Hams",
                      "tier": "primary"
                },
                {
                      "part": "glute",
                      "label": "Glutes",
                      "tier": "primary"
                },
                {
                      "part": "core",
                      "label": "Core & Back",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Bottom Knee Angle",
                "target": "80°–95° (parallel+)",
                "goodEffect": "Activates quads, glutes, and adductors fully through a productive range.",
                "wrongEffect": "Half-squats limit glute growth; collapsing knees inward risks knee ligaments."
          },
          {
                "joint": "Torso-to-Hip Angle",
                "target": "45°–60° neutral spine",
                "goodEffect": "Keeps the barbell balanced directly over midfoot for maximum power.",
                "wrongEffect": "Excessive forward tip loads the lower back (\"good morning\" squat)."
          }
    ],
    defaultSets: 4,
    defaultReps: 6,
    defaultWeightKg: 80,
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    muscle: 'Legs',
    secondary: ['Back', 'Core'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    cues: [
      'Keep soft knees and push your hips straight backward as the bar hugs your thighs.',
      'Stop lowering when hip flexion finishes (typically mid-shin) with a completely flat spine.',
      'Squeeze glutes to snap back tall without hyperextending the lower back.',
    ],
    keepInMind: [
      'Do not turn it into a squat by bending your knees excessively during the descent.',
      'Keep the bar touching or hovering right against your legs — drifting forward strains the spine.',
      'Keep your chin tucked in line with your torso instead of craning upward at the mirror.',
    ],
    musclesWorked: {
          "primary": [
                "Hamstrings (Back of thighs)",
                "Glutes"
          ],
          "secondary": [
                "Lower Back (Erector Spinae)",
                "Upper Back & Traps",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Core & Abs",
                "Calves"
          ],
          "impact": "Builds strong, resilient hamstrings, powerful hips, and bulletproof posterior-chain posture.",
          "callouts": [
                {
                      "part": "thigh",
                      "label": "Hamstrings",
                      "tier": "primary"
                },
                {
                      "part": "glute",
                      "label": "Glutes",
                      "tier": "primary"
                },
                {
                      "part": "back",
                      "label": "Lower/Upper Back",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Soft Knee Lock Angle",
                "target": "155°–165° (fixed)",
                "goodEffect": "Locks tension directly onto the hamstrings and glutes all rep long.",
                "wrongEffect": "Bending knees past 130° shifts tension away into a squat."
          },
          {
                "joint": "Bottom Hip Hinge Angle",
                "target": "75°–90°",
                "goodEffect": "Hits maximum hamstring stretch while keeping the spine 100% flat.",
                "wrongEffect": "Reaching deeper by rounding the lower back puts shear stress on spinal discs."
          }
    ],
    defaultSets: 3,
    defaultReps: 10,
    defaultWeightKg: 70,
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscle: 'Legs',
    secondary: ['Core'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    cues: [
      'Rest only the top of your back laces on the bench; take most load on the front foot.',
      'Hinge slightly forward for glute bias or stay tall for quad emphasis.',
      'Keep front knee stable and drive straight through the full front foot.',
    ],
    keepInMind: [
      'Avoid pushing heavily off the back leg — keep roughly 80–90% of load on the front foot.',
      'Use a stance long enough so your front heel stays planted flat throughout.',
      'Hold a light counterbalance or dumbbell in one hand if balance limits your reps.',
    ],
    musclesWorked: {
          "primary": [
                "Front Quads (Front of thigh)",
                "Front Glutes"
          ],
          "secondary": [
                "Hamstrings",
                "Calves",
                "Adductors & Hip Stabilizers"
          ],
          "stabilizers": [
                "Core & Obliques",
                "Forearms / Grip (holding dumbbells)"
          ],
          "impact": "Unmatched single-leg strength builder that corrects leg imbalances and challenges balance.",
          "callouts": [
                {
                      "part": "thigh",
                      "label": "Front Quads",
                      "tier": "primary"
                },
                {
                      "part": "glute",
                      "label": "Front Glutes",
                      "tier": "primary"
                },
                {
                      "part": "shin",
                      "label": "Calves",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Front Knee Bottom Angle",
                "target": "85°–95°",
                "goodEffect": "Balances deep quad & glute loading with stable midfoot balance.",
                "wrongEffect": "Stance too short lifts the front heel and overloads the kneecap."
          },
          {
                "joint": "Torso Lean Angle",
                "target": "15°–25° forward (glute bias)",
                "goodEffect": "Aligns force into the front glute and quad evenly.",
                "wrongEffect": "Arching backward shifts load onto the back hip flexor and lower back."
          }
    ],
    defaultSets: 3,
    defaultReps: 10,
    defaultWeightKg: 16,
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscle: 'Legs',
    secondary: [],
    equipment: 'Machine',
    difficulty: 'Beginner',
    cues: [
      'Position feet shoulder-width apart in the middle of the sled.',
      'Lower until knees hit ~90 degrees while keeping tailbone glued to the pad.',
      'Press smoothly without aggressively locking the knees.',
    ],
    keepInMind: [
      'Stop lowering immediately if your lower back or hips curl off the backrest.',
      'Never forcefully snap or hyperextend your knees at the top of the press.',
      'Keep knees aligned with toes and hold the side handles firmly to anchor your torso.',
    ],
    musclesWorked: {
          "primary": [
                "Quads (Front of thighs)",
                "Glutes"
          ],
          "secondary": [
                "Hamstrings",
                "Calves"
          ],
          "stabilizers": [
                "Core & Lower Back (kept flat on pad)"
          ],
          "impact": "Loads the legs heavily with zero balance limit or spinal compression.",
          "callouts": [
                {
                      "part": "thigh",
                      "label": "Quads",
                      "tier": "primary"
                },
                {
                      "part": "glute",
                      "label": "Glutes",
                      "tier": "primary"
                },
                {
                      "part": "shin",
                      "label": "Calves",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Bottom Knee Angle",
                "target": "85°–95°",
                "goodEffect": "Maximizes quad and glute depth while keeping pelvis flat against the pad.",
                "wrongEffect": "Lowering past the point where tailbone curls off stresses the lower spine."
          },
          {
                "joint": "Top Knee Lockout",
                "target": "165°–172° (soft bend)",
                "goodEffect": "Keeps muscles under tension and protects the knee joint safely.",
                "wrongEffect": "Forcefully snapping to 180°+ hyperextends knees under heavy load."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 120,
  },
  {
    id: 'overhead-press',
    name: 'Standing Overhead Press',
    muscle: 'Shoulders',
    secondary: ['Arms', 'Core'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    cues: [
      'Squeeze glutes and quads to lock down the lower body.',
      'Start bar on front delts with forearms vertical from every angle.',
      'Press straight up, tucking your chin briefly, then push head slightly through at lockout.',
    ],
    keepInMind: [
      'Avoid excessive backward lower-back lean — lower the weight if you turn it into an incline press.',
      'Keep wrists straight and bar stacked over the heel of your palm, not bent back.',
      'Take a firm breath and brace your core before initiating each rep.',
    ],
    musclesWorked: {
          "primary": [
                "Shoulders (Front & Side Deltoids)"
          ],
          "secondary": [
                "Triceps",
                "Upper Chest",
                "Upper Traps"
          ],
          "stabilizers": [
                "Core & Abs",
                "Glutes & Quads",
                "Lower Back"
          ],
          "impact": "Develops strong, broad shoulders and full-body vertical pressing stability.",
          "callouts": [
                {
                      "part": "delt",
                      "label": "Shoulders",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Triceps",
                      "tier": "primary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Forearm Vertical Angle",
                "target": "90° straight up",
                "goodEffect": "Channels shoulder and tricep force vertically with maximum efficiency.",
                "wrongEffect": "Elbows flaring behind the bar leaks force and strains shoulders."
          },
          {
                "joint": "Top Shoulder Lockout",
                "target": "175°–180° stacked",
                "goodEffect": "Stacks barbell directly over ears, shoulders, hips, and midfoot.",
                "wrongEffect": "Pressing forward arches the lower back and compresses lumbar joints."
          }
    ],
    defaultSets: 4,
    defaultReps: 8,
    defaultWeightKg: 40,
  },
  {
    id: 'lateral-raise',
    name: 'Dumbbell Lateral Raise',
    muscle: 'Shoulders',
    secondary: [],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    cues: [
      'Raise dumbbells slightly forward of the body in the scapular plane (~30 degrees).',
      'Lead with the elbows and stop around shoulder height.',
      'Control the descent for 2 seconds to keep tension on the side delts.',
    ],
    keepInMind: [
      'Resist shrugging your shoulders up toward your ears — keep traps relaxed.',
      'Do not swing your torso or heave heavy dumbbells with hip momentum.',
      'Keep hands slightly below or level with elbows to reduce shoulder irritation.',
    ],
    musclesWorked: {
          "primary": [
                "Side Shoulders (Lateral Deltoids)"
          ],
          "secondary": [
                "Front Deltoids",
                "Upper Traps (minimal when controlled)"
          ],
          "stabilizers": [
                "Core",
                "Forearms / Grip"
          ],
          "impact": "Isolates the side delts directly to create wider, balanced shoulders.",
          "callouts": [
                {
                      "part": "delt",
                      "label": "Side Delts",
                      "tier": "primary"
                },
                {
                      "part": "upperArm",
                      "label": "Upper Arms",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Scapular Raise Plane",
                "target": "25°–30° forward of sides",
                "goodEffect": "Lines up cleanly with side-delt fibers and frees shoulder joint space.",
                "wrongEffect": "Raising straight out behind the torso can pinch shoulder tendons."
          },
          {
                "joint": "Top Arm Elevation",
                "target": "85°–90° (shoulder height)",
                "goodEffect": "Peaks side-delt tension without upper-trap takeover.",
                "wrongEffect": "Going above 100° shifts effort to neck traps and irritates the cuff."
          }
    ],
    defaultSets: 3,
    defaultReps: 15,
    defaultWeightKg: 8,
  },
  {
    id: 'face-pull',
    name: 'Cable Face Pull',
    muscle: 'Shoulders',
    secondary: ['Back'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    cues: [
      'Set rope slightly above forehead height and grab with thumbs pointing back.',
      'Pull toward your nose while rotating forearms back into a double-bicep pose.',
      'Pause 1 second and avoid arching your lower back.',
    ],
    keepInMind: [
      'Make sure your hands pull back past your ears, not elbows dragging backward past hands.',
      'Keep ribs down and glutes lightly engaged so you do not lean back heavily.',
      'Prioritize clean external rotation and pause over heavy stack weight.',
    ],
    musclesWorked: {
          "primary": [
                "Rear Shoulders (Posterior Deltoids)",
                "Upper Back (Rhomboids & Mid Traps)"
          ],
          "secondary": [
                "Rotator Cuff (External Rotators)",
                "Biceps & Forearms"
          ],
          "stabilizers": [
                "Core & Ribs",
                "Glutes"
          ],
          "impact": "Strengthens posture, shoulder health, and the often-neglected back of the shoulders.",
          "callouts": [
                {
                      "part": "delt",
                      "label": "Rear Delts",
                      "tier": "primary"
                },
                {
                      "part": "back",
                      "label": "Upper Back",
                      "tier": "primary"
                },
                {
                      "part": "forearm",
                      "label": "Forearms",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Pull Elbow Angle",
                "target": "85°–95°",
                "goodEffect": "Targets rear delts and mid traps cleanly while opening the chest.",
                "wrongEffect": "Letting elbows drop below shoulders turns it into a bicep curl/row."
          },
          {
                "joint": "External Rotation Angle",
                "target": "Hands back past ears",
                "goodEffect": "Strengthens the rotator cuff for healthy posture and pressing stability.",
                "wrongEffect": "Dragging elbows past hands internally rotates and strains the shoulder."
          }
    ],
    defaultSets: 3,
    defaultReps: 15,
    defaultWeightKg: 14,
  },
  {
    id: 'db-bicep-curl',
    name: 'Dumbbell Bicep Curl',
    muscle: 'Arms',
    secondary: [],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    cues: [
      'Pin elbows softly beside your ribs without swinging the torso.',
      'Supinate palms up as you curl toward your front shoulders.',
      'Lower all the way down until arms fully straighten.',
    ],
    keepInMind: [
      'Avoid using lower-back swing or lifting elbows far forward at the top.',
      'Control the lowering phase (2–3 seconds) instead of dropping the dumbbells.',
      'Keep wrists straight and neutral rather than curling them back.',
    ],
    musclesWorked: {
          "primary": [
                "Biceps (Front of upper arms)"
          ],
          "secondary": [
                "Forearms (Brachioradialis & Wrist Flexors)"
          ],
          "stabilizers": [
                "Front Shoulders",
                "Core & Lower Back"
          ],
          "impact": "Isolates the front upper arm for balanced elbow flexion strength and arm shape.",
          "callouts": [
                {
                      "part": "upperArm",
                      "label": "Biceps",
                      "tier": "primary"
                },
                {
                      "part": "forearm",
                      "label": "Forearms",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Top Elbow Flexion",
                "target": "35°–50°",
                "goodEffect": "Fully shortens the biceps peak while keeping tension steady.",
                "wrongEffect": "Swinging elbows far forward shifts stress onto the front shoulder."
          },
          {
                "joint": "Bottom Extension",
                "target": "165°–175°",
                "goodEffect": "Loads the stretched bicep fibers for stronger overall arm growth.",
                "wrongEffect": "Stopping short at 110° cuts hypertrophy nearly in half."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 12,
  },
  {
    id: 'tricep-rope-pushdown',
    name: 'Tricep Rope Pushdown',
    muscle: 'Arms',
    secondary: [],
    equipment: 'Cable',
    difficulty: 'Beginner',
    cues: [
      'Keep upper arms locked vertically against your sides.',
      'Extend fully and split the rope gently apart at the bottom.',
      'Stop returning right around 90 degrees of elbow bend.',
    ],
    keepInMind: [
      'Do not press down with your shoulders or lean over the cable with body weight.',
      'Keep elbows stationary like a hinge throughout every single rep.',
      'Use a long rope (or two handles) if your range feels cut short at lockout.',
    ],
    musclesWorked: {
          "primary": [
                "Triceps (All 3 heads — back of upper arms)"
          ],
          "secondary": [
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Core & Abs",
                "Shoulder Blades"
          ],
          "impact": "Isolates arm extension cleanly to boost bench press lockout and back-of-arm strength.",
          "callouts": [
                {
                      "part": "upperArm",
                      "label": "Triceps",
                      "tier": "primary"
                },
                {
                      "part": "forearm",
                      "label": "Forearms",
                      "tier": "secondary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "stabilizer"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Upper-Arm Torso Angle",
                "target": "0°–10° (pinned at sides)",
                "goodEffect": "Turns the elbow into a pure hinge so triceps take 100% of the work.",
                "wrongEffect": "Letting elbows drift forward or back recruits lats and shoulders."
          },
          {
                "joint": "Bottom Lockout Angle",
                "target": "170°–180° full extension",
                "goodEffect": "Contracts all 3 triceps heads completely at peak squeeze.",
                "wrongEffect": "Cutting the lockout short leaves the outer tricep undertrained."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 18,
  },
  {
    id: 'hammer-curl',
    name: 'Hammer Curl',
    muscle: 'Arms',
    secondary: [],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    cues: [
      'Hold dumbbells with neutral palms facing each other throughout.',
      'Keep wrists strong and shoulders relaxed downward.',
      'Control both concentric and eccentric phases evenly.',
    ],
    keepInMind: [
      'Do not rock your shoulders back to heave the weights upward.',
      'Pause briefly at the top without resting the dumbbells on your shoulders.',
      'Keep elbows tucked near your sides to keep tension on brachialis and forearms.',
    ],
    musclesWorked: {
          "primary": [
                "Brachialis (outer upper arm)",
                "Forearms (Brachioradialis)"
          ],
          "secondary": [
                "Biceps"
          ],
          "stabilizers": [
                "Wrists",
                "Core"
          ],
          "impact": "Adds arm thickness, stronger neutral grip, and wrist/elbow durability.",
          "callouts": [
                {
                      "part": "upperArm",
                      "label": "Biceps / Brachialis",
                      "tier": "primary"
                },
                {
                      "part": "forearm",
                      "label": "Forearms",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Shoulders",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Elbow Flexion Peak",
                "target": "40°–55°",
                "goodEffect": "Hits brachialis and forearm thickness evenly with neutral wrists.",
                "wrongEffect": "Rocking the torso backward wastes effort and strains the lower back."
          },
          {
                "joint": "Wrist Neutral Angle",
                "target": "180° straight line",
                "goodEffect": "Transfers forearm grip strength safely with zero wrist strain.",
                "wrongEffect": "Curling wrists inward irritates inner-elbow tendons."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 14,
  },
  {
    id: 'hanging-knee-raise',
    name: 'Hanging Knee Raise',
    muscle: 'Core',
    secondary: ['Arms'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    cues: [
      'Eliminate swinging by gently engaging lats before lifting.',
      'Curl your pelvis upward toward your ribs rather than just hinging hips.',
      'Lower slowly to full extension between reps.',
    ],
    keepInMind: [
      'Avoid merely raising knees with hip flexors — round the lower spine gently to target abs.',
      'Pause momentarily at the bottom if momentum builds up so every rep starts dead.',
      'Use wrist straps if grip gives out before your core fatigues.',
    ],
    musclesWorked: {
          "primary": [
                "Lower Abs (Rectus Abdominis)",
                "Obliques"
          ],
          "secondary": [
                "Hip Flexors",
                "Forearms & Grip"
          ],
          "stabilizers": [
                "Lats & Shoulders (active hang)"
          ],
          "impact": "Builds strong lower abdominal control, spinal flexion strength, and hanging grip endurance.",
          "callouts": [
                {
                      "part": "core",
                      "label": "Lower Abs",
                      "tier": "primary"
                },
                {
                      "part": "thigh",
                      "label": "Hip Flexors",
                      "tier": "secondary"
                },
                {
                      "part": "forearm",
                      "label": "Grip",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Top Hip & Pelvis Curl",
                "target": "70°–90° + pelvic tuck",
                "goodEffect": "Curls the lower spine so the abs — not just thighs — do the work.",
                "wrongEffect": "Stopping flat with zero pelvic curl only trains hip flexors."
          },
          {
                "joint": "Shoulder Hang Angle",
                "target": "165°–175° active hang",
                "goodEffect": "Eliminates momentum swinging and builds shoulder & grip stability.",
                "wrongEffect": "Swinging legs creates momentum and removes ab tension."
          }
    ],
    defaultSets: 3,
    defaultReps: 12,
    defaultWeightKg: 0,
  },
  {
    id: 'plank-hold',
    name: 'RKC Forearm Plank',
    muscle: 'Core',
    secondary: ['Shoulders'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    cues: [
      'Clench fists, squeeze glutes, and imagine pulling elbows toward toes.',
      'Keep ribs knitted down and breathe steadily through your nose.',
      'Count reps as seconds held with maximum bracing tension.',
    ],
    keepInMind: [
      'Stop the hold as soon as your lower back begins to sag or ache.',
      'Never hold your breath — take controlled, shallow diaphragmatic breaths.',
      'Keep shoulders stacked directly over elbows to protect neck and rotator cuffs.',
    ],
    musclesWorked: {
          "primary": [
                "Deep Core & Abs (Transverse & Rectus Abdominis)",
                "Obliques"
          ],
          "secondary": [
                "Shoulders",
                "Glutes"
          ],
          "stabilizers": [
                "Quads",
                "Lower Back",
                "Chest & Serratus"
          ],
          "impact": "Teaches full-body anti-extension bracing to protect the lower back in every lift.",
          "callouts": [
                {
                      "part": "core",
                      "label": "Core & Abs",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Shoulders",
                      "tier": "secondary"
                },
                {
                      "part": "glute",
                      "label": "Glutes",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Head–Hip–Ankle Line",
                "target": "175°–180° neutral",
                "goodEffect": "Maximizes deep core bracing while keeping lower back completely safe.",
                "wrongEffect": "Hip sag (<165°) compresses lower back; piked hips turn off the abs."
          },
          {
                "joint": "Shoulder-to-Elbow Stack",
                "target": "90° vertical",
                "goodEffect": "Protects neck and shoulders so core fatigues first.",
                "wrongEffect": "Elbows far ahead of shoulders strains rotator cuffs quickly."
          }
    ],
    defaultSets: 3,
    defaultReps: 45,
    defaultWeightKg: 0,
  },
  {
    id: 'kb-swing',
    name: 'Kettlebell Swing',
    muscle: 'Cardio',
    secondary: ['Legs', 'Back', 'Core'],
    equipment: 'Kettlebell',
    difficulty: 'Intermediate',
    cues: [
      'Hinge hard like a hip thrust — arms act only as ropes holding the bell.',
      'Snap hips powerfully to float the kettlebell to chest height.',
      'Wait until the bell nearly touches your thighs before hinging again.',
    ],
    keepInMind: [
      'Do not squat the bell or lift it upward using your front shoulders.',
      'Keep your back completely flat from setup through every backswing.',
      'Sharp exhale at the top of the hip snap; inhale as the bell drops back.',
    ],
    musclesWorked: {
          "primary": [
                "Glutes",
                "Hamstrings (Back of thighs)"
          ],
          "secondary": [
                "Lower & Upper Back",
                "Core & Abs",
                "Cardiovascular System (Heart & Lungs)"
          ],
          "stabilizers": [
                "Forearms & Grip",
                "Shoulders"
          ],
          "impact": "Explosive conditioning movement that builds hip power, stamina, and fat-burning output.",
          "callouts": [
                {
                      "part": "glute",
                      "label": "Glutes",
                      "tier": "primary"
                },
                {
                      "part": "thigh",
                      "label": "Hamstrings",
                      "tier": "primary"
                },
                {
                      "part": "back",
                      "label": "Back & Lungs",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Back Hinge Hip Angle",
                "target": "85°–105° flat spine",
                "goodEffect": "Loads glutes and hamstrings like a coiled spring before snapping up.",
                "wrongEffect": "Squatting the bell straight down steals hip power and hurts knees."
          },
          {
                "joint": "Top Hip Lockout",
                "target": "178°–180° standing plank",
                "goodEffect": "Floats the kettlebell cleanly to chest height from pure hip snap.",
                "wrongEffect": "Leaning backward past 180° jams the lower back."
          }
    ],
    defaultSets: 4,
    defaultReps: 20,
    defaultWeightKg: 16,
  },
  {
    id: 'burpees',
    name: 'Controlled Burpees',
    muscle: 'Cardio',
    secondary: ['Chest', 'Legs', 'Core'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    cues: [
      'Place hands firmly under shoulders and step or hop back to a crisp plank.',
      'Drop chest smoothly to the floor, press back up, and land softly on flat feet.',
      'Pace breathing consistently across intervals.',
    ],
    keepInMind: [
      'Land quietly with soft knees and flat heels to reduce knee and ankle impact.',
      'Avoid letting your lower back collapse when kicking back into the plank.',
      'Step back instead of jumping if joints feel fatigued or form breaks down.',
    ],
    musclesWorked: {
          "primary": [
                "Full Body (Quads, Chest, Core)",
                "Cardiovascular System (Heart & Lungs)"
          ],
          "secondary": [
                "Glutes",
                "Shoulders & Triceps"
          ],
          "stabilizers": [
                "Calves & Ankles",
                "Lower Back"
          ],
          "impact": "High-intensity conditioning drill that elevates heart rate and works almost every muscle at once.",
          "callouts": [
                {
                      "part": "chest",
                      "label": "Chest",
                      "tier": "primary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "primary"
                },
                {
                      "part": "thigh",
                      "label": "Legs & Heart",
                      "tier": "primary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Plank Phase Body Line",
                "target": "175°–180° braced",
                "goodEffect": "Protects the lumbar spine during fast repeated transitions.",
                "wrongEffect": "Collapsing hips downward on fatigue tweaks the lower back."
          },
          {
                "joint": "Landing Knee Angle",
                "target": "140°–155° soft bend",
                "goodEffect": "Absorbs jump impact silently through quads and glutes.",
                "wrongEffect": "Landing stiff-legged hammers knees and ankles."
          }
    ],
    defaultSets: 4,
    defaultReps: 12,
    defaultWeightKg: 0,
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    muscle: 'Cardio',
    secondary: ['Core', 'Shoulders'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    cues: [
      'Keep shoulders stacked directly over wrists and hips level.',
      'Drive alternating knees crisply toward the chest without bouncing vertically.',
      'Count one rep per pair of knee drives.',
    ],
    keepInMind: [
      'Do not let hips pike high into the air — maintain a flat plank line.',
      'Keep breathing rhythmically rather than tensing up and holding your breath.',
      'Slow down the tempo first if lower back starts rocking side to side.',
    ],
    musclesWorked: {
          "primary": [
                "Core & Abs",
                "Hip Flexors & Quads"
          ],
          "secondary": [
                "Shoulders",
                "Chest",
                "Cardiovascular System"
          ],
          "stabilizers": [
                "Glutes",
                "Wrists & Forearms"
          ],
          "impact": "Combines dynamic core stability with brisk cardio conditioning.",
          "callouts": [
                {
                      "part": "core",
                      "label": "Abs / Core",
                      "tier": "primary"
                },
                {
                      "part": "thigh",
                      "label": "Hip Flexors",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Shoulders",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Torso Plank Angle",
                "target": "175°–180° level hips",
                "goodEffect": "Forces abs and shoulders to resist bouncing while driving heart rate.",
                "wrongEffect": "Piking hips high removes abdominal challenge."
          },
          {
                "joint": "Wrist-to-Shoulder Stack",
                "target": "90° vertical",
                "goodEffect": "Anchors upper body stably and protects wrists during fast pace.",
                "wrongEffect": "Drifting shoulders backward overloads triceps and loses rhythm."
          }
    ],
    defaultSets: 3,
    defaultReps: 20,
    defaultWeightKg: 0,
  },
  {
    id: 'world-greatest-stretch',
    name: "World's Greatest Stretch",
    muscle: 'Mobility',
    secondary: ['Legs', 'Back'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    cues: [
      'Step into a deep lunge with back knee straight and strong.',
      'Drop inside elbow toward the ankle, then sweep the arm skyward following your eyes.',
      'Alternate sides smoothly for controlled breaths.',
    ],
    keepInMind: [
      'Move slowly within a pain-free range — never force a joint past comfortable stretch.',
      'Keep your front heel flat on the floor as your elbow drops downward.',
      'Exhale deeply as you rotate your chest open toward the ceiling.',
    ],
    musclesWorked: {
          "primary": [
                "Hip Flexors & Groin",
                "Hamstrings & Glutes",
                "Thoracic (Upper/Mid) Spine"
          ],
          "secondary": [
                "Shoulders & Chest Opener",
                "Core"
          ],
          "stabilizers": [
                "Calves & Ankles"
          ],
          "impact": "All-in-one dynamic warm-up that unlocks tight hips, hamstrings, chest, and mid-back rotation.",
          "callouts": [
                {
                      "part": "glute",
                      "label": "Hips & Glutes",
                      "tier": "primary"
                },
                {
                      "part": "thigh",
                      "label": "Hamstrings",
                      "tier": "primary"
                },
                {
                      "part": "back",
                      "label": "Mid-Back Rotation",
                      "tier": "primary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Front Lunge Knee Angle",
                "target": "90° heel flat",
                "goodEffect": "Opens front hip flexor, ankle, and rear groin smoothly.",
                "wrongEffect": "Lifting the front heel cuts ankle mobility benefit."
          },
          {
                "joint": "Thoracic Rotation Sweep",
                "target": "70°–90° chest open",
                "goodEffect": "Restores mid-back rotation and opens tight chest muscles.",
                "wrongEffect": "Twisting only the neck/arm misses the spine opener."
          }
    ],
    defaultSets: 2,
    defaultReps: 8,
    defaultWeightKg: 0,
  },
  {
    id: 'cat-cow-thoracic',
    name: 'Cat-Cow & Thoracic Opener',
    muscle: 'Mobility',
    secondary: ['Back', 'Core'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    cues: [
      'Inhale into gentle spinal extension lifting sternum and tailbone.',
      'Exhale fully into a rounded upper back pushing the floor away.',
      'Move segment by segment without rushing.',
    ],
    keepInMind: [
      'Focus motion in the upper/mid back (thoracic spine) rather than cranking the lower back.',
      'Keep elbows straight and hands positioned directly under your shoulders.',
      'Stop immediately if you feel sharp pinching in the spine or wrists; fold a towel under knees if needed.',
    ],
    musclesWorked: {
          "primary": [
                "Spine (Thoracic & Lumbar Mobility)",
                "Core & Abdominals"
          ],
          "secondary": [
                "Shoulders & Shoulder Blades",
                "Hips & Pelvis"
          ],
          "stabilizers": [
                "Arms & Wrists"
          ],
          "impact": "Gently mobilizes every spinal segment, relieves stiffness, and improves breathing mechanics.",
          "callouts": [
                {
                      "part": "back",
                      "label": "Full Spine",
                      "tier": "primary"
                },
                {
                      "part": "core",
                      "label": "Core",
                      "tier": "primary"
                },
                {
                      "part": "delt",
                      "label": "Shoulders",
                      "tier": "secondary"
                }
          ]
    },
    biomechanics: [
          {
                "joint": "Shoulder-Over-Wrist Stack",
                "target": "90° vertical",
                "goodEffect": "Isolates spinal wave cleanly across thoracic and lumbar segments.",
                "wrongEffect": "Shifting forward/back reduces smooth segmental movement."
          },
          {
                "joint": "Spinal Range",
                "target": "Smooth flexion ↔ extension",
                "goodEffect": "Lubricates spinal joints, relieves stiffness, and improves breathing.",
                "wrongEffect": "Forcing end-range in the lower back causes pinching instead of relief."
          }
    ],
    defaultSets: 2,
    defaultReps: 10,
    defaultWeightKg: 0,
  },
];

export const DEFAULT_TEMPLATES = [
  {
    id: 'tpl-push-power',
    name: 'Push Power',
    focus: 'Chest · Shoulders · Triceps',
    durationMin: 45,
    intensity: 'Strength',
    exercises: [
      { exerciseId: 'barbell-bench-press', sets: 4, reps: 8, weightKg: 60 },
      { exerciseId: 'incline-db-press', sets: 3, reps: 10, weightKg: 22 },
      { exerciseId: 'overhead-press', sets: 3, reps: 8, weightKg: 35 },
      { exerciseId: 'lateral-raise', sets: 3, reps: 15, weightKg: 8 },
      { exerciseId: 'tricep-rope-pushdown', sets: 3, reps: 12, weightKg: 18 },
    ],
  },
  {
    id: 'tpl-pull-strength',
    name: 'Pull Strength',
    focus: 'Back · Rear Delts · Biceps',
    durationMin: 45,
    intensity: 'Strength',
    exercises: [
      { exerciseId: 'pull-ups', sets: 4, reps: 8, weightKg: 0 },
      { exerciseId: 'barbell-row', sets: 4, reps: 8, weightKg: 55 },
      { exerciseId: 'lat-pulldown', sets: 3, reps: 12, weightKg: 45 },
      { exerciseId: 'face-pull', sets: 3, reps: 15, weightKg: 14 },
      { exerciseId: 'hammer-curl', sets: 3, reps: 12, weightKg: 14 },
    ],
  },
  {
    id: 'tpl-lower-core',
    name: 'Legs & Core',
    focus: 'Quads · Hamstrings · Abs',
    durationMin: 50,
    intensity: 'Hypertrophy',
    exercises: [
      { exerciseId: 'back-squat', sets: 4, reps: 6, weightKg: 80 },
      { exerciseId: 'romanian-deadlift', sets: 3, reps: 10, weightKg: 70 },
      { exerciseId: 'bulgarian-split-squat', sets: 3, reps: 10, weightKg: 16 },
      { exerciseId: 'hanging-knee-raise', sets: 3, reps: 12, weightKg: 0 },
      { exerciseId: 'plank-hold', sets: 3, reps: 45, weightKg: 0 },
    ],
  },
  {
    id: 'tpl-hiit-express',
    name: 'HIIT Express',
    focus: 'Full Body · Conditioning',
    durationMin: 25,
    intensity: 'Cardio',
    exercises: [
      { exerciseId: 'kb-swing', sets: 4, reps: 20, weightKg: 16 },
      { exerciseId: 'burpees', sets: 4, reps: 12, weightKg: 0 },
      { exerciseId: 'push-ups', sets: 3, reps: 15, weightKg: 0 },
      { exerciseId: 'mountain-climbers', sets: 3, reps: 20, weightKg: 0 },
    ],
  },
  {
    id: 'tpl-mobility-reset',
    name: 'Mobility Reset',
    focus: 'Hips · Spine · Recovery',
    durationMin: 20,
    intensity: 'Recovery',
    exercises: [
      { exerciseId: 'world-greatest-stretch', sets: 2, reps: 8, weightKg: 0 },
      { exerciseId: 'cat-cow-thoracic', sets: 2, reps: 10, weightKg: 0 },
      { exerciseId: 'plank-hold', sets: 2, reps: 40, weightKg: 0 },
    ],
  },
];

function dateDaysAgo(daysAgo, hour = 18, minute = 15) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export function isoDate(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getExerciseById(id) {
  return EXERCISES.find((e) => e.id === id) || null;
}

function buildSeedSets(repsArr, weightKg) {
  return repsArr.map((reps) => ({ reps, weightKg, done: true }));
}

export const GOAL_PRESETS = [
  {
    id: 'strength',
    label: 'Build Strength',
    desc: 'Heavy lifts & progressive overload',
    goals: { weeklyWorkouts: 4, dailyMinutes: 50, dailyCalories: 420, dailyWaterMl: 3000 },
  },
  {
    id: 'fat-loss',
    label: 'Lose Fat',
    desc: 'High consistency & calorie burn',
    goals: { weeklyWorkouts: 5, dailyMinutes: 45, dailyCalories: 500, dailyWaterMl: 3000 },
  },
  {
    id: 'fitness',
    label: 'Stay Fit',
    desc: 'Balanced strength & cardio',
    goals: { weeklyWorkouts: 4, dailyMinutes: 40, dailyCalories: 380, dailyWaterMl: 2750 },
  },
  {
    id: 'mobility',
    label: 'Mobility & Core',
    desc: 'Joint health, posture & recovery',
    goals: { weeklyWorkouts: 5, dailyMinutes: 30, dailyCalories: 260, dailyWaterMl: 2500 },
  },
];

export const ACCENT_PRESETS = [
  { id: 'lime', label: 'Lime', dark: '#a3e635', light: '#3f7d12' },
  { id: 'cyan', label: 'Cyan', dark: '#22d3ee', light: '#0e7490' },
  { id: 'coral', label: 'Coral', dark: '#fb7185', light: '#be123c' },
  { id: 'violet', label: 'Violet', dark: '#a78bfa', light: '#6d28d9' },
];

export function createFreshState(profileOverrides = {}) {
  const base = createSeedState();
  return {
    version: 1,
    profile: {
      ...base.profile,
      ...profileOverrides,
      goals: {
        ...base.profile.goals,
        ...(profileOverrides.goals || {}),
      },
    },
    hydration: { [isoDate()]: 0 },
    templates: structuredClone(DEFAULT_TEMPLATES),
    history: [],
    bodyMetrics: [],
    activeWorkout: null,
  };
}

export function createSeedState() {
  const history = [
    {
      id: 'w-seed-1',
      name: 'Push Power',
      startedAt: dateDaysAgo(0, 7, 10).toISOString(),
      durationMin: 42,
      calories: 315,
      rpe: 8,
      notes: 'Felt strong on bench press; kept rest tight at 90s.',
      exercises: [
        { exerciseId: 'barbell-bench-press', sets: buildSeedSets([8, 8, 8, 7], 62.5) },
        { exerciseId: 'incline-db-press', sets: buildSeedSets([10, 10, 9], 22) },
        { exerciseId: 'lateral-raise', sets: buildSeedSets([15, 15, 14], 8) },
        { exerciseId: 'tricep-rope-pushdown', sets: buildSeedSets([12, 12, 12], 18) },
      ],
    },
    {
      id: 'w-seed-2',
      name: 'HIIT Express',
      startedAt: dateDaysAgo(1, 18, 30).toISOString(),
      durationMin: 26,
      calories: 295,
      rpe: 9,
      notes: 'Fast pace with crisp swings.',
      exercises: [
        { exerciseId: 'kb-swing', sets: buildSeedSets([20, 20, 20, 20], 16) },
        { exerciseId: 'burpees', sets: buildSeedSets([12, 12, 10, 10], 0) },
        { exerciseId: 'mountain-climbers', sets: buildSeedSets([20, 20, 20], 0) },
      ],
    },
    {
      id: 'w-seed-3',
      name: 'Pull Strength',
      startedAt: dateDaysAgo(2, 17, 45).toISOString(),
      durationMin: 46,
      calories: 340,
      rpe: 8,
      notes: 'Clean full ROM pull-ups on every set.',
      exercises: [
        { exerciseId: 'pull-ups', sets: buildSeedSets([9, 8, 8, 7], 0) },
        { exerciseId: 'barbell-row', sets: buildSeedSets([8, 8, 8, 8], 57.5) },
        { exerciseId: 'lat-pulldown', sets: buildSeedSets([12, 12, 11], 45) },
        { exerciseId: 'face-pull', sets: buildSeedSets([15, 15, 15], 14) },
        { exerciseId: 'hammer-curl', sets: buildSeedSets([12, 12, 10], 14) },
      ],
    },
    {
      id: 'w-seed-4',
      name: 'Legs & Core',
      startedAt: dateDaysAgo(4, 18, 0).toISOString(),
      durationMin: 52,
      calories: 420,
      rpe: 9,
      notes: 'Back squat felt super dialed in.',
      exercises: [
        { exerciseId: 'back-squat', sets: buildSeedSets([6, 6, 6, 6], 82.5) },
        { exerciseId: 'romanian-deadlift', sets: buildSeedSets([10, 10, 10], 70) },
        { exerciseId: 'bulgarian-split-squat', sets: buildSeedSets([10, 10, 10], 16) },
        { exerciseId: 'hanging-knee-raise', sets: buildSeedSets([12, 12, 12], 0) },
      ],
    },
    {
      id: 'w-seed-5',
      name: 'Mobility Reset',
      startedAt: dateDaysAgo(5, 8, 0).toISOString(),
      durationMin: 22,
      calories: 110,
      rpe: 4,
      notes: 'Hips opened up nicely before work.',
      exercises: [
        { exerciseId: 'world-greatest-stretch', sets: buildSeedSets([8, 8], 0) },
        { exerciseId: 'cat-cow-thoracic', sets: buildSeedSets([10, 10], 0) },
        { exerciseId: 'plank-hold', sets: buildSeedSets([45, 45], 0) },
      ],
    },
    {
      id: 'w-seed-6',
      name: 'Push Power',
      startedAt: dateDaysAgo(7, 18, 10).toISOString(),
      durationMin: 44,
      calories: 325,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'barbell-bench-press', sets: buildSeedSets([8, 8, 8, 6], 60) },
        { exerciseId: 'incline-db-press', sets: buildSeedSets([10, 10, 10], 20) },
        { exerciseId: 'overhead-press', sets: buildSeedSets([8, 8, 8], 35) },
        { exerciseId: 'lateral-raise', sets: buildSeedSets([15, 15, 15], 7.5) },
      ],
    },
    {
      id: 'w-seed-7',
      name: 'Pull Strength',
      startedAt: dateDaysAgo(9, 17, 30).toISOString(),
      durationMin: 45,
      calories: 330,
      rpe: 7,
      notes: '',
      exercises: [
        { exerciseId: 'pull-ups', sets: buildSeedSets([8, 8, 7, 7], 0) },
        { exerciseId: 'barbell-row', sets: buildSeedSets([8, 8, 8, 8], 55) },
        { exerciseId: 'single-arm-db-row', sets: buildSeedSets([10, 10, 10], 24) },
        { exerciseId: 'db-bicep-curl', sets: buildSeedSets([12, 12, 12], 12) },
      ],
    },
    {
      id: 'w-seed-8',
      name: 'Legs & Core',
      startedAt: dateDaysAgo(11, 18, 20).toISOString(),
      durationMin: 49,
      calories: 395,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'back-squat', sets: buildSeedSets([6, 6, 6, 6], 80) },
        { exerciseId: 'leg-press', sets: buildSeedSets([12, 12, 12], 120) },
        { exerciseId: 'romanian-deadlift', sets: buildSeedSets([10, 10, 9], 67.5) },
      ],
    },
    {
      id: 'w-seed-9',
      name: 'HIIT Express',
      startedAt: dateDaysAgo(14, 7, 30).toISOString(),
      durationMin: 24,
      calories: 270,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'kb-swing', sets: buildSeedSets([20, 20, 20], 16) },
        { exerciseId: 'burpees', sets: buildSeedSets([10, 10, 10], 0) },
        { exerciseId: 'push-ups', sets: buildSeedSets([15, 15, 15], 0) },
      ],
    },
    {
      id: 'w-seed-10',
      name: 'Push Power',
      startedAt: dateDaysAgo(16, 18, 0).toISOString(),
      durationMin: 43,
      calories: 310,
      rpe: 7,
      notes: '',
      exercises: [
        { exerciseId: 'barbell-bench-press', sets: buildSeedSets([8, 8, 7, 7], 57.5) },
        { exerciseId: 'incline-db-press', sets: buildSeedSets([10, 9, 9], 20) },
        { exerciseId: 'cable-chest-fly', sets: buildSeedSets([12, 12, 12], 12) },
      ],
    },
    {
      id: 'w-seed-11',
      name: 'Legs & Core',
      startedAt: dateDaysAgo(19, 17, 50).toISOString(),
      durationMin: 48,
      calories: 390,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'back-squat', sets: buildSeedSets([6, 6, 6, 5], 77.5) },
        { exerciseId: 'romanian-deadlift', sets: buildSeedSets([10, 10, 10], 65) },
      ],
    },
    {
      id: 'w-seed-12',
      name: 'Pull Strength',
      startedAt: dateDaysAgo(23, 18, 0).toISOString(),
      durationMin: 44,
      calories: 320,
      rpe: 7,
      notes: '',
      exercises: [
        { exerciseId: 'pull-ups', sets: buildSeedSets([7, 7, 6, 6], 0) },
        { exerciseId: 'barbell-row', sets: buildSeedSets([8, 8, 8], 52.5) },
        { exerciseId: 'lat-pulldown', sets: buildSeedSets([12, 12, 12], 42.5) },
      ],
    },
    {
      id: 'w-seed-13',
      name: 'HIIT Express',
      startedAt: dateDaysAgo(27, 7, 15).toISOString(),
      durationMin: 25,
      calories: 280,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'kb-swing', sets: buildSeedSets([20, 20, 20], 14) },
        { exerciseId: 'mountain-climbers', sets: buildSeedSets([20, 20, 20], 0) },
      ],
    },
    {
      id: 'w-seed-14',
      name: 'Push Power',
      startedAt: dateDaysAgo(32, 18, 0).toISOString(),
      durationMin: 40,
      calories: 290,
      rpe: 7,
      notes: '',
      exercises: [
        { exerciseId: 'barbell-bench-press', sets: buildSeedSets([8, 8, 8], 55) },
        { exerciseId: 'overhead-press', sets: buildSeedSets([8, 8, 8], 32.5) },
      ],
    },
    {
      id: 'w-seed-15',
      name: 'Legs & Core',
      startedAt: dateDaysAgo(38, 18, 10).toISOString(),
      durationMin: 46,
      calories: 365,
      rpe: 8,
      notes: '',
      exercises: [
        { exerciseId: 'back-squat', sets: buildSeedSets([6, 6, 6], 75) },
        { exerciseId: 'leg-press', sets: buildSeedSets([12, 12, 12], 110) },
      ],
    },
  ];

  const bodyMetrics = [
    { id: 'bm-1', date: isoDate(dateDaysAgo(28)), weightKg: 76.2, waistCm: 84, note: 'Starting block' },
    { id: 'bm-2', date: isoDate(dateDaysAgo(21)), weightKg: 75.7, waistCm: 83.5, note: 'Sleep consistent' },
    { id: 'bm-3', date: isoDate(dateDaysAgo(14)), weightKg: 75.4, waistCm: 83, note: 'Energy up in sessions' },
    { id: 'bm-4', date: isoDate(dateDaysAgo(7)), weightKg: 74.9, waistCm: 82.5, note: 'Solid progress' },
    { id: 'bm-5', date: isoDate(dateDaysAgo(1)), weightKg: 74.6, waistCm: 82, note: 'Feeling lean and strong' },
  ];

  const today = isoDate();
  return {
    version: 1,
    profile: {
      name: '',
      email: '',
      goal: 'strength',
      experience: 'Intermediate',
      accent: 'lime',
      onboarded: false,
      unit: 'kg',
      theme: 'dark',
      soundEnabled: true,
      autoRestTimer: true,
      defaultRestSec: 90,
      goals: {
        weeklyWorkouts: 4,
        dailyMinutes: 45,
        dailyCalories: 400,
        dailyWaterMl: 2750,
      },
    },
    hydration: {
      [today]: 1500,
    },
    templates: structuredClone(DEFAULT_TEMPLATES),
    history,
    bodyMetrics,
    activeWorkout: null,
  };
}
