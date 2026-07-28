// ─────────────────────────────────────────────────────────────────────────────
// Evaluación 1 · API del Mundial 2026
// Diplomado IPS · Módulo 3 — Backend y APIs REST
// ─────────────────────────────────────────────────────────────────────────────
import express from 'express'
import cors from 'cors'
import { continentes, grupos, selecciones, partidos } from './datos-mundial.js'

const app = express()

app.use(cors())
//mimddleware
app.use(express.json()) //transformar todas las peticiones en json validos

//Muestra el array de las selecciones
app.get('/api/selecciones', (req, res) => {
    res.status(200).json(selecciones)
})

//Busca seleccion por el id
app.get('/api/selecciones/id/:id', (req, res) =>{
    const id = Number(req.params.id)
    const seleccion = selecciones.find(s => s.id === id)

    if(!seleccion){
        return res.status(404).json({error: 'Selección no encontrada'})
    }
    
    return res.status(200).json(seleccion)
})

//Busca selecciones por continente
app.get('/api/selecciones/continente/:continente', (req, res) =>{
    const nombre = req.params.continente

    const continente = continentes.find(s => s.nombre === nombre)
    if(!continente){
        return res.status(404).json({error: 'Cotinente no encontrado'})
    }

    const seleccionesList = selecciones.filter(s => s.continenteId === continente.id)
    return res.status(200).json(seleccionesList)
})

//Busca las selecciones que ganaron al menos una copa
app.get('/api/selecciones/campeon', (req, res) => {
    const campeones = selecciones.filter(s => s.copas.length > 0)
    return res.status(200).json(campeones)
})

//Listado plano de todas las copas de todas las selecciones
app.get('/api/copas',(req, res) => {
    const copas = selecciones.flatMap(s => s.copas).sort()
    return res.status(200).json(copas)
})

//busca todas las copas de una selecion
app.get('/api/copas/:seleccion',(req, res) =>{
    const nombre = req.params.seleccion
    const seleccion = selecciones.find(s => s.nombre.toLowerCase() === nombre.toLowerCase())

    if(!seleccion){
        return res.status(404).json({error: 'Selección no encontrada'})
    }
    
    return res.status(200).json(seleccion.copas)
})

//busca el resultado de una semifinal
app.get('/api/worldcup/2026/semifinals/:n', (req, res) =>{
    const numero = Number(req.params.n)
    const semifinal = partidos.semifinales.find(s => s.numero === numero)

    if(!semifinal) return res.status(404).json({error: 'semifinal no encontrada'})
    
    const local = selecciones.find(s => s.id === semifinal.local.seleccionId)
    const visita = selecciones.find(s => s.id === semifinal.visita.seleccionId)

    if(!local) return res.status(404).json({error: 'local no encontrado'})
    if(!visita) return res.status(404).json({error: 'visita no encontrado'})

    const ganador = semifinal.local.goles > semifinal.visita.goles ? local.nombre : visita.nombre
    const partido = {
        partido: `semifinal ${semifinal.numero}`,
        local: {"seleccion": local.nombre, "goles": semifinal.local.goles},
        visita: {"seleccion": visita.nombre, "goles": semifinal.visita.goles},
        ganador
    }
    return res.status(200).json(partido)
})

//busca todas las semifinales
app.get('/api/worldcup/2026/semifinals', (req, res) =>{
    const resultados = partidos.semifinales.map(semifinal => {
        const local = selecciones.find(s => s.id === semifinal.local.seleccionId)
        const visita = selecciones.find(s => s.id === semifinal.visita.seleccionId)
        const ganador = semifinal.local.goles > semifinal.visita.goles ? local.nombre : visita.nombre

        return {
            partido: `semifinal ${semifinal.numero}`,
            local: {"seleccion": local.nombre, "goles": semifinal.local.goles},
            visita: {"seleccion": visita.nombre, "goles": semifinal.visita.goles},
            ganador
        }
    })
    res.status(200).json(resultados)
})

//busca la final quién jugó, los goles, y quién ganó.
app.get('/api/worldcup/2026/final', (req, res) =>{
    const final = partidos.final.map(final => {
        const local = selecciones.find(s => s.id === final.local.seleccionId)
        const visita = selecciones.find(s => s.id === final.visita.seleccionId)
        const ganador = final.local.goles > final.visita.goles ? local.nombre : visita.nombre
        
        return {
            partido: 'final',
            local: {"seleccion": local.nombre, "goles": final.local.goles},
            visita: {"seleccion": visita.nombre, "goles": final.visita.goles},
            ganador
    }
    })

    res.status(200).json(final)
})

//muestra tabla de posiciones por rankind FIFA
app.get('/api/grupos/:nombre/tabla',(req, res) =>{
    const nombre = req.params.nombre
    const grupo = grupos.find(s => s.nombre.toLowerCase() === nombre.toLowerCase())
    const tabla = selecciones.filter(s => s.grupoId === grupo.id).sort((a, b) => a.fifaRanking - b.fifaRanking)
    res.status(200).json(tabla)
})

//resumen del torneo en un solo objeto
app.get('/api/estadisticas', (req, res) => {

})

//Agrega los semifinalistas
app.post('/api/worldcup/2026/semifinals/:n',(req, res) =>{
    const numero = Number(req.params.n)
    const {local,visita} = req.body
    if(numero <= 0 || numero >= 5) return res.status(400).json({error: `El número de la semifinal no se encuentra entre el rango 1 y 4, es ${numero}`})
    
    const semifinal = {
        numero: partidos.semifinales.length+1,
        local,
        visita
    }

    partidos.semifinales.push(semifinal)
    res.status(201).json({message: 'Se agrego semifinal correctamente'})
})
//Agrega los finalistas
app.post('/api/worldcup/2026/final',(req, res) =>{
    const {local, visita} = req.body
    const equipo1 = selecciones.find(s => s.id === local.seleccionId)
    const equipo2 = selecciones.find(s => s.id === visita.seleccionId)
    const ganador = local.goles > visita.goles ? equipo1.nombre : equipo2.nombre

    const final = {
        local,
        visita
    }

    if (local.goles > visita.goles){
        equipo1.copas.push(2026)
    }
    else{
        equipo2.copas.push(2026)
    }
    
    partidos.final.push(final)
    res.status(201).json({message: `Se agrego la final correctamente y el ganador del mundial es ${ganador}`})
})

//escucha a la api para saber si esta levantada
const PORT = 3000
app.listen(PORT, () => {
    console.log(`⚽ API del Mundial escuchando en http://localhost:${PORT}`)
})