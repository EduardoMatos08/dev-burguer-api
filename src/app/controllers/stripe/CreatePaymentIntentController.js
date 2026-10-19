import Stripe from 'stripe';
import * as Yup from 'yup';

import 'dotenv/config';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Calculando o valor total do pedido com base nos produtos e suas quantidades
// Recebe a lista de produtos explicitamente para evitar dependência do escopo
const CalculateOrderAmount = (products) => {
	const totalAmount = products.reduce(
		(acc, product) => acc + product.price * product.quantity,
		0,
	);
	return totalAmount;
};

class CreatePaymentIntentController {
	async store(req, res) {
		// Criando um schema de validação para os dados do pedido
		const schema = Yup.object({
			products: Yup.array()
				.of(
					Yup.object({
						id: Yup.number().required(),
						quantity: Yup.number().required(),
						price: Yup.number().required(),
					}),
				)
				.required(),
		});

		// Validando os dados do pedido usando o schema criado
		try {
			schema.validateSync(req.body, { abortEarly: false, strict: true });
		} catch (error) {
			return res.status(400).json({ errors: error.errors });
		}

		// Criando Payment Intent com o montante e a moeda
		const paymentIntent = await stripe.paymentIntents.create({
			amount: CalculateOrderAmount(req.body.products),
			currency: 'brl',
			automatic_payment_methods: { enabled: true },
		});

		// Retornando o client secret do Payment Intent para o frontend
		res.send({
			clientSecret: paymentIntent.client_secret,
			dpmCheckerLink: `https://dashboard.stripe.com/settings/payment_methods/review?transaction_id=${paymentIntent.id}`,
		});
	}
}

export default new CreatePaymentIntentController();
