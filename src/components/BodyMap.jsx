import { AnatomyViewer } from 'open-anatomy-3d-react'
import 'open-anatomy-3d-react/styles.css'
import { REGIONS } from '../data/regions'

// Anatomy structures (keys from open-anatomy-3d) that belong to each body region on the site.
const REGION_KEYS = {
  head: ['brain', 'skull', 'eye_l', 'eye_r', 'cranial_nerves'],
  chest: ['lung_l', 'lung_r', 'heart', 'trachea', 'bronchi', 'intercostals_l', 'intercostals_r'],
  stomach: ['stomach', 'small_intestine', 'colon', 'appendix', 'esophagus', 'pancreas', 'spleen'],
  liver: ['liver', 'gallbladder'],
  kidney: ['kidney_l', 'kidney_r', 'ureter_l', 'ureter_r', 'adrenal_l', 'adrenal_r', 'bladder'],
  pelvis: ['uterus', 'ovary_l', 'ovary_r', 'prostate', 'reproductive', 'vagina', 'pelvic_floor', 'fallopian_tubes'],
  spine: ['spine_cervical', 'spine_thoracic', 'spine_lumbar', 'spinal_cord', 'back_muscles_l', 'back_muscles_r'],
  joints: ['shoulder_l', 'shoulder_r', 'knee_l', 'knee_r', 'hip_l', 'hip_r', 'elbow_l', 'elbow_r'],
  legs: ['femur_l', 'femur_r', 'quadriceps_l', 'quadriceps_r', 'hamstrings_l', 'hamstrings_r', 'calf_l', 'calf_r', 'veins_leg_l', 'veins_leg_r'],
  feet: ['foot_l', 'foot_r', 'ankle_l', 'ankle_r'],
  skin: ['forearm_l', 'forearm_r', 'upper_arm_muscles_l', 'upper_arm_muscles_r', 'humerus_l', 'humerus_r', 'hand_l', 'hand_r'],
}

// Reverse lookup: structure key -> region id (first region wins).
const KEY_TO_REGION = {}
for (const [regionId, keys] of Object.entries(REGION_KEYS)) {
  for (const key of keys) if (!(key in KEY_TO_REGION)) KEY_TO_REGION[key] = regionId
}

const VALID = new Set(REGIONS.map((r) => r.id))

export default function BodyMap({ selected, onSelect, onHoverChange }) {
  const highlightedKeys = selected && VALID.has(selected) ? REGION_KEYS[selected] || [] : []

  return (
    <div className="bodymap">
      <AnatomyViewer
        className="oa3d-viewer bodymap-viewer"
        defaultSex="male"
        showSexToggle
        defaultLayers={{
          skin: false,
          skeleton: true,
          joints: true,
          muscles: false,
          organs: true,
          vessels: false,
          nerves: false,
        }}
        modelUrls={{ male: './models/anatomy-male.glb', female: './models/anatomy-female.glb' }}
        highlightedKeys={highlightedKeys}
        hoverColor="#8fc4a4"
        highlightColor="#c9974f"
        hoverHint="Click to see concerns"
        onStructureClick={(key) => {
          const regionId = KEY_TO_REGION[key]
          if (regionId) onSelect(regionId)
        }}
        onStructureHover={(key) => onHoverChange?.(key ? KEY_TO_REGION[key] ?? null : null)}
      />
      <p className="model-credit">
        3D model: BodyParts3D © DBCLS (CC BY 4.0); female organs: HuBMAP (CC BY 4.0); female body: MakeHuman (CC0). Modified by open-anatomy-3d (CC BY 4.0).
      </p>
    </div>
  )
}
