import type { Locale } from "@/i18n/config";
import { CONTACT_EMAIL } from "@/lib/site";

type Section = { title: string; body: string[] };

/** curriclean.com/support: the support URL both app stores ask for. */
export const SUPPORT: Record<Locale, { title: string; intro: string; sections: Section[] }> = {
	en: {
		title: "Support",
		intro: `Need help with CurriClean, in the app or on the website? Write to ${CONTACT_EMAIL}. We answer within 2 business days.`,
		sections: [
			{
				title: "I can't sign in",
				body: [
					"Use \"Forgot password?\" on the sign-in page to get a link and set a new one. It also works if you signed up with Google, GitHub or Microsoft and want a password. New account? Confirm your email with the link we sent (check spam too).",
				],
			},
			{
				title: "My CV",
				body: ["Your CV is used only for the analysis you ask for and is never stored, so attach or paste it again for each analysis."],
			},
			{
				title: "Delete your account",
				body: ["In the app or on the website, open the account menu and choose \"Delete account\", or go to curriclean.com/delete-account."],
			},
		],
	},
	pt: {
		title: "Suporte",
		intro: `Precisa de ajuda com o CurriClean, no app ou no site? Escreva para ${CONTACT_EMAIL}. Respondemos em até 2 dias úteis.`,
		sections: [
			{
				title: "Não consigo entrar",
				body: [
					"Use \"Esqueceu a senha?\" na tela de entrar para receber um link e criar outra. Também serve para quem criou a conta com Google, GitHub ou Microsoft e quer uma senha. Conta nova? Confirme o e-mail pelo link que enviamos (veja também o spam).",
				],
			},
			{
				title: "Meu currículo",
				body: ["Seu currículo é usado só na análise que você pede e nunca é armazenado: anexe ou cole de novo a cada análise."],
			},
			{
				title: "Excluir a conta",
				body: ["No app ou no site, abra o menu da conta e escolha \"Excluir conta\", ou acesse curriclean.com/delete-account."],
			},
		],
	},
};
