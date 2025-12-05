const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cloudinary = require('cloudinary').v2;

const app = express();
const PORT = 3000;
const MONGODB_URI = 'mongodb+srv://gemenismago_db_user:fG0D3zJnJHxcF6DH@cluster0.eqn19i5.mongodb.net/tienda_celulares?retryWrites=true&w=majority';

cloudinary.config({
    cloud_name: 'diai8ougu',
    api_key: '685616436294659',
    api_secret: 'iKS2HsIRjfePmFTYyv9gHoWeYeI'
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));

mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    family: 4
})
.then(() => console.log('Conectado a MongoDB'))
.catch(err => console.log('Error MongoDB:', err));

const CelularSchema = new mongoose.Schema({
    marca: { type: String, required: true },
    modelo: { type: String, required: true },
    precio: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    descripcion: String,
    especificaciones: {
        pantalla: String,
        procesador: String,
        ram: String,
        almacenamiento: String,
        bateria: String,
        camara: String,
        sistemaOperativo: String
    },
    imagenBase64: String,
    fechaCreacion: { type: Date, default: Date.now },
    activo: { type: Boolean, default: true }
});

const VentaSchema = new mongoose.Schema({
    celularId: { type: mongoose.Schema.Types.ObjectId, ref: 'Celular', required: true },
    cantidad: { type: Number, required: true },
    precioUnitario: Number,
    total: Number,
    cliente: {
        nombre: { type: String, required: true },
        telefono: String,
        documento: String
    },
    metodoPago: String,
    fechaVenta: { type: Date, default: Date.now },
    estado: { type: String, default: 'completada' }
});

const Celular = mongoose.model('Celular', CelularSchema);
const Venta = mongoose.model('Venta', VentaSchema);

app.get('/api/celulares', async (req, res) => {
    try {
        const celulares = await Celular.find({ activo: true }).sort({ fechaCreacion: -1 });
        res.json(celulares);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/celulares/:id', async (req, res) => {
    try {
        const celular = await Celular.findById(req.params.id);
        if (!celular) return res.status(404).json({ error: 'No encontrado' });
        res.json(celular);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/celulares', async (req, res) => {
    try {
        let datos = { ...req.body };
        if (datos.imagenBase64 && datos.imagenBase64.length > 500) {
            try {
                let imagenParaSubir = datos.imagenBase64;
                if (!imagenParaSubir.startsWith('data:')) {
                    imagenParaSubir = 'data:image/jpeg;base64,' + imagenParaSubir;
                }
                const resultado = await cloudinary.uploader.upload(imagenParaSubir, {
                    folder: 'celulares',
                    transformation: [{ width: 800, height: 800, crop: 'limit' }, { quality: 'auto:good' }]
                });
                datos.imagenBase64 = resultado.secure_url;
            } catch (cloudError) {
                console.log('Cloudinary fallo:', cloudError.message);
            }
        }
        const celular = new Celular(datos);
        await celular.save();
        res.status(201).json(celular);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/celulares/:id', async (req, res) => {
    try {
        let datos = { ...req.body };
        if (datos.imagenBase64 && datos.imagenBase64.length > 500 && !datos.imagenBase64.startsWith('http')) {
            try {
                let imagenParaSubir = datos.imagenBase64;
                if (!imagenParaSubir.startsWith('data:')) {
                    imagenParaSubir = 'data:image/jpeg;base64,' + imagenParaSubir;
                }
                const resultado = await cloudinary.uploader.upload(imagenParaSubir, {
                    folder: 'celulares',
                    transformation: [{ width: 800, height: 800, crop: 'limit' }, { quality: 'auto:good' }]
                });
                datos.imagenBase64 = resultado.secure_url;
            } catch (cloudError) {
                console.log('Cloudinary fallo:', cloudError.message);
            }
        }
        const celular = await Celular.findByIdAndUpdate(req.params.id, datos, { new: true });
        if (!celular) return res.status(404).json({ error: 'No encontrado' });
        res.json(celular);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/celulares/:id', async (req, res) => {
    try {
        const celularId = req.params.id;
        const ventasEliminadas = await Venta.deleteMany({ celularId: celularId });
        const celular = await Celular.findByIdAndDelete(celularId);
        if (!celular) return res.status(404).json({ error: 'No encontrado' });
        if (celular.imagenBase64 && celular.imagenBase64.includes('cloudinary')) {
            try {
                const urlParts = celular.imagenBase64.split('/');
                const filename = urlParts[urlParts.length - 1].split('.')[0];
                const publicId = 'celulares/' + filename;
                await cloudinary.uploader.destroy(publicId);
            } catch (cloudError) {}
        }
        res.json({ success: true, message: 'Celular y ventas eliminados', ventasEliminadas: ventasEliminadas.deletedCount });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/celulares/buscar', async (req, res) => {
    try {
        const q = req.query.q || '';
        const celulares = await Celular.find({
            activo: true,
            $or: [{ marca: { $regex: q, $options: 'i' } }, { modelo: { $regex: q, $options: 'i' } }]
        });
        res.json(celulares);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/ventas', async (req, res) => {
    try {
        const ventas = await Venta.find().sort({ fechaVenta: -1 });
        res.json(ventas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/ventas/:id', async (req, res) => {
    try {
        const venta = await Venta.findById(req.params.id);
        if (!venta) return res.status(404).json({ error: 'No encontrada' });
        res.json(venta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/ventas', async (req, res) => {
    try {
        const { celularId, cantidad } = req.body;
        const celular = await Celular.findById(celularId);
        if (!celular) return res.status(404).json({ error: 'Celular no encontrado' });
        if (celular.stock < cantidad) return res.status(400).json({ error: 'Stock insuficiente' });
        const venta = new Venta(req.body);
        await venta.save();
        celular.stock -= cantidad;
        await celular.save();
        res.status(201).json(venta.toObject());
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/ventas/:id', async (req, res) => {
    try {
        const venta = await Venta.findById(req.params.id);
        if (!venta) return res.status(404).json({ error: 'Venta no encontrada' });
        const celular = await Celular.findById(venta.celularId);
        if (celular) {
            celular.stock += venta.cantidad;
            await celular.save();
        }
        await Venta.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Venta eliminada y stock restaurado', stockRestaurado: venta.cantidad });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/upload/imagen', async (req, res) => {
    try {
        const { imagen } = req.body;
        if (!imagen) return res.status(400).json({ error: 'No hay imagen' });
        const resultado = await cloudinary.uploader.upload(imagen, {
            folder: 'celulares',
            transformation: [{ width: 800, height: 800, crop: 'limit' }, { quality: 'auto:good' }]
        });
        res.json({ success: true, url: resultado.secure_url, publicId: resultado.public_id });
    } catch (error) {
        res.json({ success: true, url: req.body.imagen, message: 'Guardado como Base64' });
    }
});

app.get('/', (req, res) => {
    res.json({ nombre: 'API Sistema de Ventas', version: '1.0.0', endpoints: { celulares: '/api/celulares', ventas: '/api/ventas' } });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('API INICIADA');
    console.log('Puerto: ' + PORT);
    console.log('API: http://localhost:' + PORT + '/api');
    console.log('');
});
