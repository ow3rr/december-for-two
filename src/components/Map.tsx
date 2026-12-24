import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { base } from './Art'
import type { Place } from '../data/model'
import type { PlaceId } from '../data/links'

const frame = L.latLngBounds([59.895, 30.213], [59.978, 30.391])
const labels: [number, number, string, number][] = [
  [59.9408, 30.266, 'Васильевский остров', 0],
  [59.9367, 30.291, 'Нева', 0],
  [59.918, 30.31, 'Коломна', 0],
  [59.949, 30.334, 'Нева', 0],
  [59.9155, 30.237, 'Финский залив', 0],
  [59.9564, 30.309, 'Петроградская сторона', 0],
  [59.9331, 30.3104, 'Исаакиевская пл.', 14],
  [59.92658, 30.295, 'Мариинский театр', 14],
  [59.93072, 30.289, 'Новая Голландия', 14],
  [59.9219, 30.3011, 'Никольский сад', 14],
  [59.9387, 30.316, 'Дворцовая пл.', 14],
  [59.9446, 30.324, 'Марсово поле', 14],
  [59.934, 30.337, 'Невский проспект', 14],
  [59.929, 30.309, 'Мойка', 14],
  [59.932, 30.349, 'Фонтанка', 14],
  [59.9306, 30.2926, 'Дом 12', 17],
  [59.9244, 30.2425, 'Севкабель Порт', 16],
  [59.9359, 30.315, 'Адмиралтейская', 16],
  [59.9342, 30.324, 'Казанский собор', 16],
  [59.9405, 30.313, 'Эрмитаж', 16],
]
export default function CityMap({ items, open }: { items: Place[]; open: (id: PlaceId) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const cb = useRef(open)
  cb.current = open
  const key = items.map((p) => p.id).join(',')
  useEffect(() => {
    if (!ref.current) return
    const map = L.map(ref.current, {
      zoomControl: false,
      attributionControl: false,
      maxZoom: 18,
      minZoom: 11,
      zoomSnap: 0.25,
      scrollWheelZoom: false,
      maxBounds: frame,
      maxBoundsViscosity: 1,
    })
    L.imageOverlay(base + 'art/petersburg.svg', frame, { alt: 'Карта Санкт-Петербурга' }).addTo(map)
    const controls = L.control.zoom({
      position: 'topright',
      zoomInTitle: 'Приблизить',
      zoomOutTitle: 'Отдалить',
    })
    controls.addTo(map)
    const layer = L.layerGroup().addTo(map)
    const fit = () => {
      map.invalidateSize()
      map.setMinZoom(Math.min(14, map.getBoundsZoom(frame, true)))
      if (items.length > 0)
        map.fitBounds(
          items.map((p) => p.coords),
          { paddingTopLeft: [32, 44], paddingBottomRight: [65, 59], maxZoom: 16, animate: false },
        )
      else map.setView([59.934, 30.311], 13)
    }
    const draw = () => {
      layer.clearLayers()
      labels
        .filter((l) => map.getZoom() >= l[3])
        .forEach(([a, b, label]) =>
          L.marker([a, b], {
            icon: L.divIcon({ className: 'district', html: label, iconSize: [160, 22] }),
            interactive: false,
            keyboard: false,
            zIndexOffset: -1000,
          }).addTo(layer),
        )
      const groups: { point: L.Point; ps: Place[]; idx: number }[] = []
      items.forEach((p, i) => {
        const point = map.latLngToLayerPoint(p.coords)
        const group = groups.find((g) => point.distanceTo(g.point) < 39)
        if (group) group.ps.push(p)
        else groups.push({ point, ps: [p], idx: i })
      })
      groups.forEach(({ ps, idx }) => {
        const multi = ps.length > 1
        const m = L.marker(ps[0].coords, {
          title: ps.map((p) => p.name).join(' · '),
          icon: L.divIcon({
            className: 'pin' + (multi ? ' cluster' : ''),
            html: '<span>' + (multi ? '×' + ps.length : idx + 1) + '</span>',
            iconSize: [36, 36],
          }),
        }).addTo(layer)
        m.on('click', () => {
          if (!multi) cb.current(ps[0].id)
          else if (map.getZoom() < 17.9)
            map.fitBounds(
              ps.map((p) => p.coords),
              { padding: [50, 50], maxZoom: 18 },
            )
          else {
            const div = document.createElement('div')
            ps.forEach((p) => {
              const b = document.createElement('button')
              b.textContent = p.name
              b.onclick = () => cb.current(p.id)
              div.append(b)
            })
            L.popup().setLatLng(ps[0].coords).setContent(div).openOn(map)
          }
        })
      })
    }
    fit()
    draw()
    map.on('zoomend', draw)
    const ro = new ResizeObserver(() => fit())
    ro.observe(ref.current)
    return () => {
      ro.disconnect()
      map.remove()
    }
  }, [key])
  return (
    <div className="mapShell">
      <div className="cityMap" ref={ref} aria-label="Интерактивная карта мест" />
      <a className="attrib" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
        © OpenStreetMap · ODbL
      </a>
    </div>
  )
}
