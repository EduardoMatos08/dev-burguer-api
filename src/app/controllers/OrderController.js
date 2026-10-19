import * as Yup from 'yup';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../schemas/order.js';

class OrderController {
	// _-_- CRIAÇÃO DE PEDIDOS -_-_ //

	async store(req, res) {
		// Criando um schema de validação para os dados do produto
		const schema = Yup.object({
			products: Yup.array()
				.of(
					Yup.object({
						id: Yup.number().required(),
						quantity: Yup.number().required(),
					}),
				)
				.required(),
		});

		// Validando os dados do produto usando o schema criado
		try {
			schema.validateSync(req.body, { abortEarly: false, strict: true });
		} catch (error) {
			return res.status(400).json({ errors: error.errors });
		}

		// Informações do usuário:
		const { userId, userName } = req;

		// Usuário enviando requisição com informações dos produtos:
		const { products } = req.body;

		if (!Array.isArray(products) || products.length === 0) {
			return res.status(400).json({ error: 'Products array is required.' });
		}

		// Garantir que os ids sejam números e evitar NaN
		const productsId = products
			.map((product) => Number(product.id))
			.filter((id) => Number.isFinite(id));

		if (productsId.length === 0) {
			return res.status(400).json({ error: 'No valid product ids provided.' });
		}

		// Recebendo apenas os produtos com os id's requeridos e suas categorias
		let allOfProducts;
		try {
			allOfProducts = await Product.findAll({
				where: {
					id: productsId,
				},
				include: {
					model: Category,
					as: 'category',
					attributes: ['name'],
				},
			});
		} catch (dbErr) {
			return res
				.status(500)
				.json({ error: 'Database error', details: dbErr.message });
		}

		// Recebendo apenas as informações que queremos dos objetos de produtos
		const selectedInfoOfProducts = allOfProducts.map((product) => {
			// Definindo a quantidade (proteger caso não encontre no payload)
			const found = products.find(
				(bodyProduct) => Number(bodyProduct.id) === product.id,
			);
			const quantity = found ? Number(found.quantity) : 1;

			// Inserindo as informações num objeto
			const newProduct = {
				id: product.id,
				name: product.name,
				price: product.price,
				category: product.category.name,
				quantity: quantity,
				url: product.id,
			};

			return newProduct;
		});

		// Enviando informações conforme o Schema do Mongo
		const order = [
			{
				user: {
					id: userId,
					name: userName,
				},
				products: selectedInfoOfProducts,
				status: 'Pedido realizado',
			},
		];

		// Armazenando pedido no MongoDB
		const newOrder = await Order.create(order);

		return res.status(201).json({ message: 'Order created!', newOrder });
	}

	async update(req, res) {
		// Criando um schema de validação para os dados do produto
		const schema = Yup.object({
			status: Yup.string()
				.oneOf([
					'Pedido realizado',
					'Em preparação',
					'Pedido pronto',
					'Pedido a caminho',
					'Entregue',
				])
				.required(),
		});

		// Validando os dados do produto usando o schema criado
		try {
			schema.validateSync(req.body, { abortEarly: false, strict: true });
		} catch (error) {
			return res.status(400).json({ errors: error.errors });
		}

		const { status } = req.body;
		const { id } = req.params;

		try {
			await Order.updateOne({ _id: id }, { status });
		} catch (err) {
			return res.status(400).json({ errror: err.message });
		}

		return res.status(200).json({ message: 'Updated successfully!' });
	}

	async index(_req, res) {
		// Buscando todos os pedidos no banco de dados usando método index() e o modelo Order
		const orders = await Order.find();
		return res.status(200).json(orders);
	}
}

export default new OrderController();
