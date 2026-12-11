import type { Metadata } from "next";

import { LegalShell } from "@/components/LegalShell";
import type { Locale } from "@/i18n/config";
import { getLocale } from "@/i18n/server";

export const metadata: Metadata = {
	title: "Use CurriClean from Claude or ChatGPT",
	description: "Connect CurriClean to Claude, ChatGPT or another AI app over MCP: track applications, analyse CV fit and tailor your CV from the chat.",
	alternates: { canonical: "/connect-ai" },
};

const MCP_URL = "https://api.curriclean.com/mcp";

type Copy = {
	title: string;
	intro: string;
	sections: { title: string; items: string[] }[];
};

const COPY: Record<Locale, Copy> = {
	en: {
		title: "Use CurriClean from Claude or ChatGPT",
		intro: `CurriClean works as an MCP server, so AI apps can use your account from the chat. The server URL is ${MCP_URL}. You sign in with your CurriClean account and choose Allow; your password never passes through the AI app.`,
		sections: [
			{
				title: "Connect",
				items: [
					"Claude: open Settings → Connectors, choose Add custom connector (or find CurriClean in the directory), paste the URL and sign in.",
					"ChatGPT: open Settings → Apps, find CurriClean and connect it (or, with developer mode on, create an app with the URL) and sign in.",
					"Other MCP clients: add a remote server with the URL; it uses OAuth with dynamic client registration.",
				],
			},
			{
				title: "What the AI app can do",
				items: [
					"List, read, save, update and delete your job applications, and see your stats.",
					"Analyse how well your CV fits a job (1 credit) and tailor your CV to its gaps (2 credits). Your CV text is used for that run and never stored.",
					"See your credit balance. It can't buy credits, see payments or change your account.",
				],
			},
			{
				title: "Try asking",
				items: [
					"\"Save this job to CurriClean: <paste the posting>.\"",
					"\"How well does my CV fit the Acme backend role? Here is my CV: …\"",
					"\"Rewrite my CV bullets for that job and list the keywords I'm missing.\"",
					"\"Move the Acme application to interviewing and show my pipeline.\"",
				],
			},
			{
				title: "Disconnect",
				items: ["Credits & billing → Connected AI apps → Disconnect. Access ends immediately."],
			},
		],
	},
	pt: {
		title: "Use o CurriClean no Claude ou no ChatGPT",
		intro: `O CurriClean funciona como servidor MCP, então apps de IA podem usar sua conta pelo chat. A URL do servidor é ${MCP_URL}. Você entra com sua conta do CurriClean e escolhe Permitir; sua senha nunca passa pelo app de IA.`,
		sections: [
			{
				title: "Conectar",
				items: [
					"Claude: abra Configurações → Conectores, escolha Adicionar conector personalizado (ou ache o CurriClean no diretório), cole a URL e entre.",
					"ChatGPT: abra Configurações → Apps, ache o CurriClean e conecte (ou, com o modo desenvolvedor ligado, crie um app com a URL) e entre.",
					"Outros clientes MCP: adicione um servidor remoto com a URL; ele usa OAuth com registro dinâmico de cliente.",
				],
			},
			{
				title: "O que o app de IA pode fazer",
				items: [
					"Listar, ler, salvar, editar e excluir suas candidaturas, e ver suas estatísticas.",
					"Analisar a aderência do seu CV a uma vaga (1 crédito) e adaptar o CV às lacunas (2 créditos). O texto do CV é usado naquela análise e nunca armazenado.",
					"Ver seu saldo de créditos. Ele não pode comprar créditos, ver pagamentos nem mudar sua conta.",
				],
			},
			{
				title: "Experimente pedir",
				items: [
					"\"Salve esta vaga no CurriClean: <cole o anúncio>.\"",
					"\"Quanto meu CV combina com a vaga de backend da Acme? Aqui está meu CV: …\"",
					"\"Reescreva os tópicos do meu CV para essa vaga e liste as palavras-chave que faltam.\"",
					"\"Mude a candidatura da Acme para entrevista e mostre meu funil.\"",
				],
			},
			{
				title: "Desconectar",
				items: ["Créditos e pagamento → Apps de IA conectados → Desconectar. O acesso termina na hora."],
			},
		],
	},
};

export default async function ConnectAiPage() {
	const c = COPY[await getLocale()];
	return (
		<LegalShell>
			<article className="flex flex-col gap-8">
				<header className="flex flex-col gap-2">
					<h1 className="text-3xl font-semibold tracking-tight">{c.title}</h1>
					<p className="text-foreground/80">{c.intro}</p>
					<code className="w-fit rounded-md bg-muted px-3 py-2 font-mono text-sm">{MCP_URL}</code>
				</header>
				{c.sections.map((s) => (
					<section key={s.title} className="flex flex-col gap-2">
						<h2 className="text-lg font-semibold">{s.title}</h2>
						<ul className="list-disc space-y-1 pl-5 leading-relaxed text-foreground/80">
							{s.items.map((i) => (
								<li key={i}>{i}</li>
							))}
						</ul>
					</section>
				))}
			</article>
		</LegalShell>
	);
}
