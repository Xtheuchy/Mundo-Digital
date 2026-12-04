import axios from 'axios';

export interface Publicacion {
	id: string;
	titulo: string;
	resumen: string;
	contenido: string;
	imagen: string;
	categoria: string;
	etiquetas: string[];
	fecha: string;
	url: string;
	autor: string;
}

const BLOGGER_CONFIG = {
	apiKey: import.meta.env.BLOGGER_API_KEY,
	blogId: import.meta.env.BLOGGER_BLOG_ID,
	limite: 5,
};

function obtenerResumen(html = ''): string {
	const texto = html
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/<figcaption[\s\S]*?<\/figcaption>/gi, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

	return texto.length > 160 ? texto.slice(0, 160) + '...' : texto;
}

function obtenerImagen(post: any): string {
	if (post.images?.[0]?.url) {
		return post.images[0].url;
	}
	const match = post.content?.match(/<img[^>]+src="([^"]+)"/i);
	return match ? match[1] : '';
}

function formatearFecha(fechaISO: string): string {
	return new Date(fechaISO).toLocaleDateString('es-ES', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

export async function obtenerPublicaciones(
	limite = BLOGGER_CONFIG.limite
): Promise<Publicacion[]> {
	if (!BLOGGER_CONFIG.apiKey || !BLOGGER_CONFIG.blogId) {
		throw new Error('Faltan BLOGGER_API_KEY o BLOGGER_BLOG_ID en el archivo .env');
	}

	const url = `https://www.googleapis.com/blogger/v3/blogs/${BLOGGER_CONFIG.blogId}/posts`;

	const { data } = await axios.get(url, {
		params: {
			key: BLOGGER_CONFIG.apiKey,
			maxResults: limite,
			fetchImages: true,
			orderBy: 'published',
			fields: 'items(id,title,content,published,url,labels,images,author/displayName)',
		},
	});

	const items = data.items ?? [];

	return items.map((post: any) => ({
		id: post.id,
		titulo: post.title,
		resumen: obtenerResumen(post.content),
		imagen: obtenerImagen(post),
		categoria: post.labels?.[0] ?? 'Tecnología',
		etiquetas: post.labels ?? [],
		fecha: formatearFecha(post.published),
		url: post.url,
		autor: post.author?.displayName ?? 'Mundo Digital',
	}));
}
