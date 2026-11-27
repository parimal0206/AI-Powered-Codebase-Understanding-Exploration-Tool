import MermaidDiagram from '../MermaidDiagram'

export default function ArchitectureTab({ data }) {
  if (!data) {
    return <div className="explorer-empty">Analyze a project to explore its architecture.</div>
  }

  if (!data.mermaidDiagram) {
    return (
      <div className="tab-page">
        <div className="card architecture-empty">
          <h3>Architecture diagram unavailable</h3>
          <p>
            The analysis did not identify enough reliable components to create a diagram.
            Try analyzing the project again or inspect its files in the Structure tab.
          </p>
          {data.analysisWarning && <p className="architecture-warning">{data.analysisWarning}</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="tab-page">
      <div className="card architecture-card">
        <div className="architecture-heading">
          <div>
            <h3>System architecture</h3>
            <p>
              Core concepts are grouped by the directories of their supporting files.
              Connections are AI-inferred from the analyzed code and may need verification.
            </p>
          </div>
          <div className="architecture-legend" aria-label="Diagram legend">
            <span className="architecture-legend-dot" />
            AI-identified component
          </div>
        </div>
        <div className="architecture-canvas">
          <MermaidDiagram chart={data.mermaidDiagram} />
        </div>
        {data.analysisWarning && <p className="architecture-warning">{data.analysisWarning}</p>}
      </div>
    </div>
  )
}
