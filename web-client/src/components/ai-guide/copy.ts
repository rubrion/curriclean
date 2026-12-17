import type { Locale } from "@/i18n/config";

/** Copy of the "use your own AI" guide (/connect-ai) and its landing section. */
export const MCP_URL = "https://api.curriclean.com/mcp";
export const CLAUDE_CODE_CMD = `claude mcp add --transport http --scope user curriclean ${MCP_URL}`;

const json = (v: unknown) => JSON.stringify(v, null, 2);

export interface GuideStep {
	text: string;
	/** A menu path, shown as chips: Settings › Connectors. */
	path?: string[];
	/** Inline code after the text. */
	code?: string;
}

export interface Platform {
	id: string;
	name: string;
	kind: string;
	steps: GuideStep[];
	snippet?: { file?: string; code: string };
	note?: string;
}

export interface GuideCopy {
	metaTitle: string;
	metaDescription: string;
	eyebrow: string;
	title: string;
	lead: string;
	urlLabel: string;
	facts: string[];
	copy: string;
	copied: string;
	flowTitle: string;
	flowLead: string;
	flow: {
		ai: string;
		aiSub: string;
		link: string;
		cc: string;
		ccItems: string[];
		boundary: string;
		app: string;
		appItems: string[];
	};
	fitTitle: string;
	fitLead: string;
	fit: { title: string; tag: string; steps: string[]; body: string }[];
	setupTitle: string;
	setupLead: string;
	platforms: Platform[];
	signinTitle: string;
	signin: { title: string; body: string }[];
	promptsTitle: string;
	promptsLead: string;
	prompts: string[];
	toolsTitle: string;
	tools: [string, string, "read" | "write"][];
	readLabel: string;
	writeLabel: string;
	canTitle: string;
	cannotTitle: string;
	faqTitle: string;
	faq: { q: string; a: string }[];
	disconnectTitle: string;
	disconnect: string;
	cta: string;
	ctaSignedIn: string;
	landing: { eyebrow: string; title: string; lead: string; steps: { title: string; body: string }[]; guide: string };
	navMcp: string;
	navMcpTitle: string;
}

const en: GuideCopy = {
	metaTitle: "Use CurriClean from Claude or ChatGPT (MCP)",
	metaDescription:
		"Connect CurriClean to Claude, ChatGPT or any MCP client: find open jobs that fit your CV, check your fit and keep your applications, from the chat.",
	eyebrow: "MCP server",
	title: "Use CurriClean from your own AI",
	lead: "Connect CurriClean to Claude, ChatGPT or any AI app that speaks MCP. Share your CV in the chat and ask for jobs that fit it: your AI gets open postings from CurriClean, compares them with your CV, and saves the ones you like to your applications. Everything it saves shows up here, in your pipeline.",
	urlLabel: "Server URL",
	facts: ["Sign in with your CurriClean account", "Your CV is never stored", "Disconnect anytime"],
	copy: "Copy",
	copied: "Copied",
	flowTitle: "How it works",
	flowLead: "Your AI app talks to CurriClean over MCP, only after you sign in and allow it. Your password never passes through the AI app.",
	flow: {
		ai: "Your AI",
		aiSub: "Claude, ChatGPT, Claude Code, Cursor, VS Code…",
		link: "MCP",
		cc: "CurriClean",
		ccItems: ["Finds open jobs for your CV", "Gives the full posting", "Saves applications", "Runs fit analysis and CV tailoring"],
		boundary: "You sign in and choose Allow",
		app: "Your CurriClean",
		appItems: ["Pipeline", "Fit scores", "Tailored CV"],
	},
	fitTitle: "Two ways to check your fit",
	fitLead: "Find jobs once, then pick how deep to go.",
	fit: [
		{
			title: "Your AI compares",
			tag: "Free · nothing saved",
			steps: ["find_jobs", "get_job", "your AI compares"],
			body: "Your AI reads the full posting and compares it with your CV itself, with its own model. Quick, and good for going through many jobs.",
		},
		{
			title: "CurriClean analysis",
			tag: "Uses credits · saved",
			steps: ["save_job", "analyze_fit", "tailor_cv"],
			body: "CurriClean scores the fit (0–100), lists your strengths, the gaps to work on and likely interview questions, and keeps them on the application, like in the app. Then it can rewrite your CV bullets for the gaps.",
		},
	],
	setupTitle: "Set it up",
	setupLead: "Pick your AI app. Every option ends the same way: your browser opens CurriClean, you sign in and choose Allow. No key to create or paste.",
	platforms: [
		{
			id: "claude",
			name: "Claude.ai and Desktop",
			kind: "App",
			steps: [
				{ text: "Open", path: ["Settings", "Connectors", "Add custom connector"] },
				{ text: "Name it CurriClean and paste the server URL." },
				{ text: "Click Connect, sign in to CurriClean and choose Allow." },
				{ text: "In a chat, turn CurriClean on in the tools menu. Claude Desktop uses the same connectors." },
			],
			snippet: { code: MCP_URL },
			note: "No Add custom connector button? Your plan or your organization's admin doesn't allow custom connectors.",
		},
		{
			id: "chatgpt",
			name: "ChatGPT",
			kind: "App",
			steps: [
				{ text: "Open", path: ["Settings", "Apps"] },
				{ text: "Find CurriClean and click Connect. Your browser opens CurriClean." },
				{ text: "Sign in and choose Allow." },
				{ text: "In a chat, ask for CurriClean by name." },
			],
			note: "Not listed? With developer mode on, create an app with the server URL instead. In ChatGPT Business and Enterprise, the workspace admin chooses which apps members can use.",
		},
		{
			id: "claude-code",
			name: "Claude Code",
			kind: "CLI",
			snippet: { code: CLAUDE_CODE_CMD },
			steps: [
				{ text: "Run the command in your terminal. --scope user makes CurriClean available in every project." },
				{ text: "Start Claude Code and open the MCP menu:", code: "/mcp" },
				{ text: "Select curriclean, then Authenticate. Your browser opens CurriClean." },
			],
		},
		{
			id: "cursor",
			name: "Cursor",
			kind: "Editor",
			snippet: { file: "~/.cursor/mcp.json", code: json({ mcpServers: { curriclean: { url: MCP_URL } } }) },
			steps: [
				{ text: "Add CurriClean to the file below." },
				{ text: "Open", path: ["Cursor Settings", "MCP"] },
				{ text: "CurriClean shows Needs login. Click it to sign in." },
			],
		},
		{
			id: "vscode",
			name: "VS Code",
			kind: "Editor",
			snippet: { file: ".vscode/mcp.json", code: json({ servers: { curriclean: { type: "http", url: MCP_URL } } }) },
			steps: [
				{ text: "Add CurriClean to the file below in your project." },
				{ text: "Click Start above the curriclean entry, then sign in when VS Code asks." },
			],
		},
		{
			id: "other",
			name: "Other apps",
			kind: "Any MCP client",
			snippet: { code: MCP_URL },
			steps: [
				{ text: "Add a remote MCP server with the URL below (Streamable HTTP)." },
				{ text: "Sign-in is OAuth with dynamic client registration: the app opens CurriClean in your browser." },
			],
		},
	],
	signinTitle: "What happens when you connect",
	signin: [
		{ title: "Add the URL", body: "Your AI app registers itself with CurriClean." },
		{ title: "Sign in", body: "Your browser opens CurriClean. Sign in as usual." },
		{ title: "Allow", body: "You see the app's name and what it can do, and choose Allow or Deny." },
		{ title: "Back in the chat", body: "The app is connected. Ask away." },
	],
	promptsTitle: "Try asking",
	promptsLead: "Click one to copy it, then paste it in your AI app with your CV.",
	prompts: [
		"Find remote jobs in Brazil that fit my CV. Here it is: …",
		"Open the second one and tell me how well I fit it, honestly.",
		"Save that job to CurriClean and run the full fit analysis.",
		"Rewrite my CV bullets for the gaps and list the keywords I'm missing.",
		"Save this job to CurriClean: <paste the posting>.",
		"Move the Acme application to interviewing and show my pipeline.",
	],
	toolsTitle: "What your AI can use",
	tools: [
		["find_jobs", "Open jobs that fit your CV, best first", "read"],
		["get_job", "One posting in full, open or closed", "read"],
		["save_job", "Save a posting to your applications", "write"],
		["list_applications · get_application", "Your applications and their results", "read"],
		["create_application · update_application · delete_application", "Track jobs found anywhere", "write"],
		["analyze_fit", "Fit score, strengths, gaps, interview questions (credits)", "write"],
		["tailor_cv", "CV bullets rewritten for the gaps (credits)", "write"],
		["get_stats · get_credits", "Your search in numbers, your balance", "read"],
	],
	readLabel: "reads",
	writeLabel: "saves",
	canTitle: "It can",
	cannotTitle: "It can't",
	faqTitle: "Questions",
	faq: [
		{
			q: "Does CurriClean keep my CV?",
			a: "No. Your AI sends the CV text with each request (finding jobs, a fit analysis); CurriClean uses it for that request and doesn't store or log it.",
		},
		{
			q: "What does it cost?",
			a: "Finding jobs and reading postings is free, and so is your AI comparing them with your CV. A CurriClean fit analysis or CV tailoring uses credits, like in the app: your daily free credit first, then your balance.",
		},
		{
			q: "Where do the jobs come from?",
			a: "From companies' career pages and job boards that publish their listings, refreshed every day: mostly Brazil, plus Portugal, the US and Europe. A posting that closed stays readable from the archive.",
		},
		{
			q: "Can I use it for other people's CVs?",
			a: "No. CurriClean is for your own job search, not for screening or ranking candidates.",
		},
		{
			q: "Does the AI app see my password?",
			a: "No. You sign in on CurriClean's own page; the app only gets a token for your account, which you can revoke.",
		},
	],
	disconnectTitle: "Disconnect",
	disconnect: "Credits & billing → Connected AI apps → Disconnect. Access ends immediately.",
	cta: "Create a free account",
	ctaSignedIn: "Open CurriClean",
	landing: {
		eyebrow: "Bring your own AI",
		title: "Use CurriClean from Claude or ChatGPT",
		lead: "Connect it once, then ask your AI for jobs that fit your CV, compare them, and save the best ones to your pipeline, without leaving the chat.",
		steps: [
			{ title: "Add the URL", body: "Paste the server URL in your AI app's connectors." },
			{ title: "Sign in and Allow", body: "With your CurriClean account. No key to manage." },
			{ title: "Ask for jobs", body: "Share your CV: your AI finds, compares and saves." },
		],
		guide: "Read the guide",
	},
	navMcp: "MCP",
	navMcpTitle: "Use CurriClean from your own AI (MCP)",
};

const pt: GuideCopy = {
	metaTitle: "Use o CurriClean no Claude ou no ChatGPT (MCP)",
	metaDescription:
		"Conecte o CurriClean ao Claude, ao ChatGPT ou a qualquer cliente MCP: encontre vagas abertas para o seu currículo, veja sua aderência e acompanhe suas candidaturas pelo chat.",
	eyebrow: "Servidor MCP",
	title: "Use o CurriClean pela sua própria IA",
	lead: "Conecte o CurriClean ao Claude, ao ChatGPT ou a qualquer app de IA que fale MCP. Compartilhe seu currículo no chat e peça vagas que combinem com ele: sua IA busca vagas abertas no CurriClean, compara com seu currículo e salva as que você gostar nas suas candidaturas. Tudo o que ela salva aparece aqui, no seu funil.",
	urlLabel: "URL do servidor",
	facts: ["Entre com sua conta do CurriClean", "Seu currículo nunca é salvo", "Desconecte quando quiser"],
	copy: "Copiar",
	copied: "Copiado",
	flowTitle: "Como funciona",
	flowLead: "Seu app de IA conversa com o CurriClean por MCP, só depois que você entra e permite. Sua senha nunca passa pelo app de IA.",
	flow: {
		ai: "Sua IA",
		aiSub: "Claude, ChatGPT, Claude Code, Cursor, VS Code…",
		link: "MCP",
		cc: "CurriClean",
		ccItems: ["Busca vagas para o seu currículo", "Traz a vaga completa", "Salva candidaturas", "Analisa aderência e adapta o CV"],
		boundary: "Você entra e escolhe Permitir",
		app: "Seu CurriClean",
		appItems: ["Funil", "Notas de aderência", "CV adaptado"],
	},
	fitTitle: "Duas formas de ver sua aderência",
	fitLead: "Busque as vagas uma vez e escolha até onde ir.",
	fit: [
		{
			title: "Sua IA compara",
			tag: "Grátis · nada é salvo",
			steps: ["find_jobs", "get_job", "sua IA compara"],
			body: "Sua IA lê a vaga completa e compara com seu currículo ela mesma, com o modelo dela. Rápido, bom para passar por muitas vagas.",
		},
		{
			title: "Análise do CurriClean",
			tag: "Usa créditos · fica salva",
			steps: ["save_job", "analyze_fit", "tailor_cv"],
			body: "O CurriClean dá uma nota de aderência (0–100), seus pontos fortes, as lacunas e perguntas prováveis de entrevista, e guarda tudo na candidatura, como no app. Depois pode reescrever os tópicos do seu CV para as lacunas.",
		},
	],
	setupTitle: "Configure",
	setupLead: "Escolha seu app de IA. Todas as opções terminam igual: o navegador abre o CurriClean, você entra e escolhe Permitir. Nenhuma chave para criar ou colar.",
	platforms: [
		{
			id: "claude",
			name: "Claude.ai e Desktop",
			kind: "App",
			steps: [
				{ text: "Abra", path: ["Configurações", "Conectores", "Adicionar conector personalizado"] },
				{ text: "Dê o nome CurriClean e cole a URL do servidor." },
				{ text: "Clique em Conectar, entre no CurriClean e escolha Permitir." },
				{ text: "Num chat, ative o CurriClean no menu de ferramentas. O Claude Desktop usa os mesmos conectores." },
			],
			snippet: { code: MCP_URL },
			note: "Não aparece Adicionar conector personalizado? Seu plano ou o administrador da sua organização não permite conectores personalizados.",
		},
		{
			id: "chatgpt",
			name: "ChatGPT",
			kind: "App",
			steps: [
				{ text: "Abra", path: ["Configurações", "Apps"] },
				{ text: "Ache o CurriClean e clique em Conectar. O navegador abre o CurriClean." },
				{ text: "Entre e escolha Permitir." },
				{ text: "Num chat, peça o CurriClean pelo nome." },
			],
			note: "Não aparece na lista? Com o modo desenvolvedor ligado, crie um app com a URL do servidor. No ChatGPT Business e Enterprise, o administrador escolhe quais apps os membros podem usar.",
		},
		{
			id: "claude-code",
			name: "Claude Code",
			kind: "CLI",
			snippet: { code: CLAUDE_CODE_CMD },
			steps: [
				{ text: "Rode o comando no terminal. --scope user deixa o CurriClean disponível em todos os projetos." },
				{ text: "Abra o Claude Code e o menu MCP:", code: "/mcp" },
				{ text: "Selecione curriclean e depois Authenticate. O navegador abre o CurriClean." },
			],
		},
		{
			id: "cursor",
			name: "Cursor",
			kind: "Editor",
			snippet: { file: "~/.cursor/mcp.json", code: json({ mcpServers: { curriclean: { url: MCP_URL } } }) },
			steps: [
				{ text: "Adicione o CurriClean ao arquivo abaixo." },
				{ text: "Abra", path: ["Cursor Settings", "MCP"] },
				{ text: "O CurriClean mostra Needs login. Clique para entrar." },
			],
		},
		{
			id: "vscode",
			name: "VS Code",
			kind: "Editor",
			snippet: { file: ".vscode/mcp.json", code: json({ servers: { curriclean: { type: "http", url: MCP_URL } } }) },
			steps: [
				{ text: "Adicione o CurriClean ao arquivo abaixo no seu projeto." },
				{ text: "Clique em Start acima da entrada curriclean e entre quando o VS Code pedir." },
			],
		},
		{
			id: "other",
			name: "Outros apps",
			kind: "Qualquer cliente MCP",
			snippet: { code: MCP_URL },
			steps: [
				{ text: "Adicione um servidor MCP remoto com a URL abaixo (Streamable HTTP)." },
				{ text: "O login é OAuth com registro dinâmico de cliente: o app abre o CurriClean no navegador." },
			],
		},
	],
	signinTitle: "O que acontece ao conectar",
	signin: [
		{ title: "Adicione a URL", body: "Seu app de IA se registra no CurriClean." },
		{ title: "Entre", body: "O navegador abre o CurriClean. Entre como sempre." },
		{ title: "Permita", body: "Você vê o nome do app e o que ele pode fazer, e escolhe Permitir ou Negar." },
		{ title: "De volta ao chat", body: "O app está conectado. É só pedir." },
	],
	promptsTitle: "Experimente pedir",
	promptsLead: "Clique para copiar e cole no seu app de IA junto com seu currículo.",
	prompts: [
		"Ache vagas remotas no Brasil que combinem com meu currículo. Aqui está: …",
		"Abra a segunda e me diga, com sinceridade, quanto eu combino com ela.",
		"Salve essa vaga no CurriClean e rode a análise de aderência completa.",
		"Reescreva os tópicos do meu CV para as lacunas e liste as palavras-chave que faltam.",
		"Salve esta vaga no CurriClean: <cole o anúncio>.",
		"Mude a candidatura da Acme para entrevista e mostre meu funil.",
	],
	toolsTitle: "O que sua IA pode usar",
	tools: [
		["find_jobs", "Vagas abertas para o seu currículo, das melhores para as demais", "read"],
		["get_job", "Uma vaga completa, aberta ou encerrada", "read"],
		["save_job", "Salvar uma vaga nas suas candidaturas", "write"],
		["list_applications · get_application", "Suas candidaturas e resultados", "read"],
		["create_application · update_application · delete_application", "Acompanhar vagas achadas em qualquer lugar", "write"],
		["analyze_fit", "Nota de aderência, pontos fortes, lacunas, perguntas (créditos)", "write"],
		["tailor_cv", "Tópicos do CV reescritos para as lacunas (créditos)", "write"],
		["get_stats · get_credits", "Sua busca em números, seu saldo", "read"],
	],
	readLabel: "lê",
	writeLabel: "salva",
	canTitle: "Pode",
	cannotTitle: "Não pode",
	faqTitle: "Perguntas",
	faq: [
		{
			q: "O CurriClean guarda meu currículo?",
			a: "Não. Sua IA envia o texto do currículo em cada pedido (buscar vagas, uma análise); o CurriClean usa naquele pedido e não guarda nem registra.",
		},
		{
			q: "Quanto custa?",
			a: "Buscar vagas e ler as vagas é grátis, e sua IA comparar com seu currículo também. A análise de aderência e a adaptação do CV do CurriClean usam créditos, como no app: primeiro o crédito grátis do dia, depois seu saldo.",
		},
		{
			q: "De onde vêm as vagas?",
			a: "Das páginas de carreira das empresas e de sites de vagas que publicam seus anúncios, atualizadas todo dia: principalmente do Brasil, mais Portugal, EUA e Europa. Uma vaga encerrada continua legível pelo arquivo.",
		},
		{
			q: "Posso usar com o currículo de outras pessoas?",
			a: "Não. O CurriClean é para a sua própria busca de emprego, não para triar ou ranquear candidatos.",
		},
		{
			q: "O app de IA vê minha senha?",
			a: "Não. Você entra na página do próprio CurriClean; o app só recebe um token da sua conta, que você pode revogar.",
		},
	],
	disconnectTitle: "Desconectar",
	disconnect: "Créditos e pagamento → Apps de IA conectados → Desconectar. O acesso termina na hora.",
	cta: "Crie uma conta grátis",
	ctaSignedIn: "Abrir o CurriClean",
	landing: {
		eyebrow: "Use sua própria IA",
		title: "Use o CurriClean no Claude ou no ChatGPT",
		lead: "Conecte uma vez e peça à sua IA vagas que combinem com seu currículo, compare e salve as melhores no seu funil, sem sair do chat.",
		steps: [
			{ title: "Adicione a URL", body: "Cole a URL do servidor nos conectores do seu app de IA." },
			{ title: "Entre e permita", body: "Com sua conta do CurriClean. Nenhuma chave para gerenciar." },
			{ title: "Peça vagas", body: "Compartilhe seu currículo: sua IA busca, compara e salva." },
		],
		guide: "Ver o guia",
	},
	navMcp: "MCP",
	navMcpTitle: "Use o CurriClean pela sua própria IA (MCP)",
};

export const GUIDE: Record<Locale, GuideCopy> = { en, pt };
