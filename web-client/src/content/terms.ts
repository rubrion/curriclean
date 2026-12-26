import type { Locale } from "@/i18n/config";
import { CONTACT_EMAIL } from "@/lib/site";

export const TERMS_UPDATED = "2026-12-11";

type Section = { title: string; body: string[] };

// The provider, as registered with Brazil's Receita Federal.
const COMPANY = "RUBRION TECH LTDA (Rubrion), CNPJ 57.637.752/0001-85";
const ADDRESS = "Avenida Paulista, 777, 15º andar, conj. 15, sala 2279, Bela Vista, São Paulo/SP, 01311-914";

/** Terms of use for curriclean.com, the Android and iOS apps and connected AI apps, per language. */
export const TERMS: Record<Locale, { title: string; updated: string; intro: string; sections: Section[] }> = {
	en: {
		title: "Terms of use",
		updated: "Last updated",
		intro:
			"The rules for using CurriClean: your account, credits, the AI results, connected AI apps and the limits of our liability.",
		sections: [
			{
				title: "Who we are",
				body: [
					`CurriClean (curriclean.com, the CurriClean apps for Android and iOS and its MCP server for AI apps) is offered by ${COMPANY}, ${ADDRESS}, Brazil. Contact: ${CONTACT_EMAIL}. By creating an account or using the service, you agree to these terms and to the privacy policy.`,
				],
			},
			{
				title: "Your account",
				body: [
					"You must be at least 16. Give accurate details and keep access to your account safe. You are responsible for what is done with it, including by the AI apps you connect.",
				],
			},
			{
				title: "Credits and payments",
				body: [
					"Each account gets a free daily credit. AI actions (fit analysis, CV tailoring) cost the credits shown in the app; what the daily credit doesn't cover comes out of prepaid credits you buy on the website. Payments are processed by Stripe.",
					`Credits have no cash value and can't be transferred. If you want a refund for credits you haven't used, write to ${CONTACT_EMAIL} within 7 days of the purchase. Credits left when you delete your account are lost.`,
				],
			},
			{
				title: "AI results",
				body: [
					"Fit scores, gaps, interview questions and CV suggestions are produced by an AI model and can be wrong or incomplete. They are advice, not a promise of any hiring outcome. Check every suggestion before you use it, and only claim experience you actually have.",
				],
			},
			{
				title: "Connected AI apps",
				body: [
					"You can connect an AI app (such as Claude or ChatGPT) over MCP. It then acts on your behalf with the permissions shown on the consent screen, including running analyses that spend your credits. You can disconnect it at any time under Credits & billing.",
					"Your use of the AI app itself is governed by the terms of the company that provides it.",
				],
			},
			{
				title: "What is not allowed",
				body: [
					"Using someone else's CV or personal data without their permission, trying to break into the service, getting around its limits or credits, overloading it with automated requests, or reselling it.",
				],
			},
			{
				title: "Availability and liability",
				body: [
					"We do our best to keep CurriClean running and your data safe, but the service is provided as is, without a guarantee of uninterrupted operation. We may change or retire features; if we ever shut the service down, we will give at least 30 days' notice.",
					"To the extent the law allows, Rubrion is not liable for indirect damages, such as lost job opportunities, arising from the use of CurriClean. Nothing in these terms limits rights that consumer protection law gives you.",
				],
			},
			{
				title: "Closing your account",
				body: [
					"You can delete your account at any time from the account menu or at curriclean.com/delete-account. We may close accounts that break these terms, telling you by email when possible.",
				],
			},
			{
				title: "Changes and governing law",
				body: [
					"We may update these terms. The date above shows the latest version, and significant changes will be announced by email before they apply.",
					"These terms are governed by Brazilian law. The courts of São Paulo/SP have jurisdiction, without prejudice to your right, as a consumer, to bring a claim where you live.",
				],
			},
		],
	},
	pt: {
		title: "Termos de uso",
		updated: "Atualizados em",
		intro:
			"As regras para usar o CurriClean: sua conta, os créditos, os resultados da IA, os apps de IA conectados e os limites da nossa responsabilidade.",
		sections: [
			{
				title: "Quem somos",
				body: [
					`O CurriClean (curriclean.com, os apps CurriClean para Android e iOS e seu servidor MCP para apps de IA) é oferecido pela ${COMPANY}, ${ADDRESS}, Brasil. Contato: ${CONTACT_EMAIL}. Ao criar uma conta ou usar o serviço, você concorda com estes termos e com a política de privacidade.`,
				],
			},
			{
				title: "Sua conta",
				body: [
					"Você precisa ter pelo menos 16 anos. Use dados verdadeiros e guarde bem o acesso à conta. Você responde pelo que é feito com ela, inclusive pelos apps de IA que conectar.",
				],
			},
			{
				title: "Créditos e pagamentos",
				body: [
					"Toda conta recebe um crédito grátis por dia. As ações de IA (análise de aderência, adaptação do CV) custam os créditos mostrados no app; o que o crédito diário não cobre sai dos créditos pré-pagos que você compra no site. Os pagamentos são processados pela Stripe.",
					`Créditos não têm valor em dinheiro e não podem ser transferidos. Se quiser o reembolso de créditos não usados, escreva para ${CONTACT_EMAIL} em até 7 dias da compra. Créditos restantes ao excluir a conta são perdidos.`,
				],
			},
			{
				title: "Resultados da IA",
				body: [
					"Notas de aderência, lacunas, perguntas de entrevista e sugestões de CV são produzidas por um modelo de IA e podem estar erradas ou incompletas. São orientações, não promessa de contratação. Revise cada sugestão antes de usar e só declare experiências que você realmente tem.",
				],
			},
			{
				title: "Apps de IA conectados",
				body: [
					"Você pode conectar um app de IA (como Claude ou ChatGPT) via MCP. Ele passa a agir em seu nome com as permissões mostradas na tela de autorização, inclusive fazendo análises que gastam seus créditos. Você pode desconectá-lo quando quiser em Créditos e pagamento.",
					"O uso do app de IA em si segue os termos da empresa que o oferece.",
				],
			},
			{
				title: "O que não é permitido",
				body: [
					"Usar o currículo ou dados pessoais de outra pessoa sem permissão, tentar invadir o serviço, contornar seus limites ou créditos, sobrecarregá-lo com acessos automáticos ou revendê-lo.",
				],
			},
			{
				title: "Disponibilidade e responsabilidade",
				body: [
					"Fazemos o possível para manter o CurriClean no ar e seus dados seguros, mas o serviço é oferecido como está, sem garantia de funcionamento ininterrupto. Podemos mudar ou encerrar recursos; se formos encerrar o serviço, avisaremos com pelo menos 30 dias de antecedência.",
					"Na medida permitida pela lei, a Rubrion não responde por danos indiretos, como perda de oportunidades de emprego, decorrentes do uso do CurriClean. Nada nestes termos limita direitos que o Código de Defesa do Consumidor ou outra lei garantem a você.",
				],
			},
			{
				title: "Encerrar a conta",
				body: [
					"Você pode excluir sua conta a qualquer momento pelo menu da conta ou em curriclean.com/delete-account. Podemos encerrar contas que violem estes termos, avisando por e-mail quando possível.",
				],
			},
			{
				title: "Mudanças e lei aplicável",
				body: [
					"Podemos atualizar estes termos. A data acima mostra a versão mais recente, e mudanças importantes serão avisadas por e-mail antes de valer.",
					"Estes termos seguem a lei brasileira. Fica eleito o foro de São Paulo/SP, sem prejuízo do seu direito, como consumidor, de usar o foro do seu domicílio.",
				],
			},
		],
	},
};
