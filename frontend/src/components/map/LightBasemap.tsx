import { TileLayer } from 'react-leaflet'

// Esri's free "Light Gray Canvas" basemap — a desaturated base layer plus a
// separate labels overlay. Same no-API-key Esri ArcGIS Online service already
// used for satellite imagery in CollectPage.tsx. Replaces CARTO's Positron
// tiles after basemaps.cartocdn.com started requiring an API key.
export function LightBasemap() {
  return (
    <>
      <TileLayer
        attribution='Tiles &copy; Esri'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
        maxZoom={16}
      />
      <TileLayer
        attribution='Labels &copy; Esri'
        url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
        maxZoom={16}
      />
    </>
  )
}
