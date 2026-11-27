import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    primaryColor: '#6366f1',
    primaryTextColor: '#f1f5f9',
    primaryBorderColor: '#818cf8',
    lineColor: '#818cf8',
    secondaryColor: '#1e1b4b',
    tertiaryColor: '#111827',
    background: '#0a0e1a',
    mainBkg: '#1e1b4b',
    nodeBorder: '#818cf8',
    clusterBkg: '#111827',
    titleColor: '#f1f5f9',
    edgeLabelBackground: '#111827',
  },
  flowchart: { curve: 'basis', padding: 16 },
  fontFamily: 'Inter, sans-serif',
})

export default function MermaidDiagram({ chart }) {
  const containerRef = useRef(null)
  const [renderError, setRenderError] = useState(null)

  useEffect(() => {
    if (!chart || !containerRef.current) return

    let active = true
    const render = async () => {
      try {
        containerRef.current.innerHTML = ''
        await mermaid.parse(chart)
        const id = `mermaid-${Date.now()}`
        const { svg } = await mermaid.render(id, chart)
        if (active && containerRef.current) {
          containerRef.current.innerHTML = svg
        }
      } catch (err) {
        console.warn('Mermaid render error:', err)
        if (active && containerRef.current) {
          containerRef.current.innerHTML = ''
          setRenderError(chart)
        }
      }
    }

    render()
    return () => {
      active = false
    }
  }, [chart])

  return (
    <div ref={containerRef} className="diagram-container">
      {renderError === chart && (
        <p className="architecture-warning" role="status">
          The architecture diagram could not be rendered. Check the analyzed project structure instead.
        </p>
      )}
    </div>
  )
}
