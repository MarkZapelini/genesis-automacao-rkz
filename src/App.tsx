import { useEffect, useMemo, useRef, useState } from 'react'
import { AdvancedMarker, APIProvider, Map, Pin, useMap } from '@vis.gl/react-google-maps'
import { createEmptyProject, type Pole } from './domain/project'
import './styles.css'

type ProjectFormat = 'KMZ' | 'KML' | 'DWG'

const samplePoles: Pole[] = [
  { id: 'p1', code: 'P-001', position: { latitude: -27.596, longitude: -48.552 }, equipment: ['nenhum'], notes: '' },
  { id: 'p2', code: 'P-002', position: { latitude: -27.595, longitude: -48.549 }, equipment: ['transformador'], notes: '' },
  { id: 'p3', code: 'P-003', position: { latitude: -27.593, longitude: -48.546 }, equipment: ['nenhum'], notes: '' },
]

function NetworkPolyline({ poles }: { poles: Pole[] }) {
  const map = useMap()

  useEffect(() => {
    if (!map) return
    const polyline = new (globalThis as typeof globalThis & { google: any }).google.maps.Polyline({
      map,
      path: poles.map((pole) => ({ lat: pole.position.latitude, lng: pole.position.longitude })),
      strokeColor: '#18b56b',
      strokeOpacity: 0.95,
      strokeWeight: 5,
    })
    return () => polyline.setMap(null)
  }, [map, poles])

  return null
}

export default function App() {
  const [project] = useState(() => ({ ...createEmptyProject('Alimentador demonstrativo'), poles: samplePoles }))
  const [selectedPoleId, setSelectedPoleId] = useState('p2')
  const [transferStatus, setTransferStatus] = useState('Nenhum arquivo selecionado')
  const [exportFormat, setExportFormat] = useState<ProjectFormat>('KML')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const selectedPole = useMemo(
    () => project.poles.find((pole) => pole.id === selectedPoleId),
    [project.poles, selectedPoleId],
  )
  const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

  const handleImport = (file?: File) => {
    if (!file) return
    const format = file.name.split('.').pop()?.toUpperCase() ?? 'arquivo'
    setTransferStatus(`${file.name} selecionado para importação ${format}`)
  }

  const exportProject = (format: ProjectFormat) => {
    if (format !== 'KML') {
      setTransferStatus(`Exportação ${format} preparada para a próxima etapa do conversor`)
      return
    }

    const coordinates = project.poles
      .map((pole) => `${pole.position.longitude},${pole.position.latitude},0`)
      .join(' ')
    const kml = `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${project.name}</name><Placemark><name>Rede projetada</name><LineString><coordinates>${coordinates}</coordinates></LineString></Placemark></Document></kml>`
    const url = URL.createObjectURL(new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${project.name.replace(/\s+/g, '-').toLowerCase()}.kml`
    anchor.click()
    URL.revokeObjectURL(url)
    setTransferStatus('Projeto exportado em KML')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">RKZ</span>
          <div><strong>Projetos de Rede</strong><small>Automação CELESC</small></div>
        </div>
        <div className="project-title"><span>Projeto atual</span><strong>{project.name}</strong></div>
        <div className="top-actions">
          <button className="button ghost">Salvar projeto</button>
          <button className="button primary">Exportar</button>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar left-panel">
          <input
            id="project-import"
            ref={fileInputRef}
            className="file-input"
            type="file"
            accept=".kml,.kmz,.dwg,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz"
            onChange={(event) => handleImport(event.target.files?.[0])}
          />
          <label className="transfer-button import" htmlFor="project-import" role="button" tabIndex={0}>
            <span className="transfer-icon">↓</span>
            <span><strong>Importar projeto</strong><small>KML, KMZ ou DWG</small></span>
          </label>

          <div className="export-choice">
            <label htmlFor="export-format">Formato de exportação</label>
            <select id="export-format" value={exportFormat} onChange={(event) => setExportFormat(event.target.value as ProjectFormat)}>
              <option value="KML">KML</option>
              <option value="KMZ">KMZ</option>
              <option value="DWG">DWG</option>
            </select>
          </div>
          <button className="transfer-button export" onClick={() => exportProject(exportFormat)}>
            <span className="transfer-icon">↑</span>
            <span><strong>Exportar projeto</strong><small>Gerar arquivo {exportFormat}</small></span>
          </button>
          <p className="transfer-status">{transferStatus}</p>

        </aside>

        <section className="map-area" aria-label="Área de desenho do projeto">
          {googleMapsKey ? (
            <APIProvider apiKey={googleMapsKey} language="pt-BR" region="BR">
              <Map
                defaultCenter={{ lat: -27.595, lng: -48.549 }}
                defaultZoom={16}
                mapId="DEMO_MAP_ID"
                mapTypeControl
                streetViewControl
                fullscreenControl={false}
                className="street-map"
              >
                <NetworkPolyline poles={project.poles} />
                {project.poles.map((pole) => {
                  const hasTransformer = pole.equipment.includes('transformador')
                  return (
                    <AdvancedMarker
                      key={pole.id}
                      position={{ lat: pole.position.latitude, lng: pole.position.longitude }}
                      title={`${pole.code}${hasTransformer ? ' · Transformador' : ''}`}
                      onClick={() => setSelectedPoleId(pole.id)}
                      zIndex={selectedPoleId === pole.id ? 1000 : 1}
                    >
                      <Pin
                        background={hasTransformer ? '#ffb020' : '#19c878'}
                        borderColor="#10231c"
                        glyphColor="#10231c"
                        glyph={hasTransformer ? 'T' : 'P'}
                        scale={hasTransformer ? 1.25 : 1}
                      />
                    </AdvancedMarker>
                  )
                })}
              </Map>
            </APIProvider>
          ) : (
            <div className="map-config-error">Configure VITE_GOOGLE_MAPS_API_KEY para carregar o Google Maps.</div>
          )}
          <div className="map-source"><strong>Mapa-base</strong><span>Google Maps · ruas, satélite e Street View</span></div>
          <div className="map-badge">Modo: visualizar projeto</div>
          <div className="coordinates">SIRGAS 2000 · 27°35'42.8”S 48°32'53.6”W</div>
        </section>

        <aside className="sidebar details-panel">
          <p className="section-label">Propriedades</p>
          {selectedPole ? (
            <div className="properties">
              <div className="object-heading"><span className="object-symbol">●</span><div><strong>{selectedPole.code}</strong><small>Poste selecionado</small></div></div>
              <label>Código<input value={selectedPole.code} readOnly /></label>
              <label>Latitude<input value={selectedPole.position.latitude} readOnly /></label>
              <label>Longitude<input value={selectedPole.position.longitude} readOnly /></label>
              <label>Equipamento<input value={selectedPole.equipment.join(', ')} readOnly /></label>
              <div className="technical-status ok"><strong>✓ Sem bloqueios</strong><span>Validação preliminar concluída</span></div>
            </div>
          ) : <p>Selecione um elemento.</p>}

          <div className="summary">
            <p className="section-label">Resumo do projeto</p>
            <div><span>Postes</span><strong>{project.poles.length}</strong></div>
            <div><span>Trechos</span><strong>2</strong></div>
            <div><span>Transformadores</span><strong>1</strong></div>
          </div>
        </aside>
      </section>
    </main>
  )
}
