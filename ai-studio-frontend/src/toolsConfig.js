// Each tool = one "channel strip" in the sidebar.
// group is used to visually cluster related strips, like sections on a mixing desk.

export const TOOL_GROUPS = [
  {
    label: 'Face',
    tools: [
      { id: 'face-swap', name: 'Face Swap', tag: 'FX-01' },
      { id: 'face-enhance', name: 'Face Enhancer', tag: 'FX-02' },
      { id: 'age-modify', name: 'Age Modifier', tag: 'FX-03' },
      { id: 'background-remove', name: 'Background Remover', tag: 'FX-04' },
    ],
  },
  {
    label: 'Voice',
    tools: [
      { id: 'voice-translate-clone', name: 'Translate + Clone', tag: 'VX-01' },
      { id: 'voice-clone', name: 'Voice Clone (custom text)', tag: 'VX-02' },
    ],
  },
  {
    label: 'Assemble',
    tools: [
      { id: 'lip-sync', name: 'Lip Sync', tag: 'AS-01' },
      { id: 'add-bgm', name: 'Background Music', tag: 'AS-02' },
      { id: 'export-gif', name: 'GIF Export', tag: 'AS-03' },
    ],
  },
]

export const ALL_TOOLS = TOOL_GROUPS.flatMap((g) => g.tools)
