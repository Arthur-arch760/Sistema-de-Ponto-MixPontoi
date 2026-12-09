import { initializeApp, cert, applicationDefault, getApps } from 'firebase-admin/app';
import { getDatabase } from 'firebase-admin/database';
import { getAuth } from 'firebase-admin/auth';
import { criarGestao } from '../servidor/gestao-service.mjs';
import { criarHandler } from '../servidor/http.mjs';
import { criarStore } from '../servidor/firebase-store.mjs';

let handlerPromise;

async function getHandler() {
    if (!handlerPromise) {
        handlerPromise = (async () => {
            const projectId = process.env.FIREBASE_PROJECT_ID || 'mixponto-ffe50';
            const databaseURL = process.env.FIREBASE_DATABASE_URL || 'https://mixponto-ffe50-default-rtdb.firebaseio.com';

            // Configure FIREBASE_SERVICE_ACCOUNT no Vercel como JSON completo
            // da conta de serviço. Nunca coloque esse conteúdo em public/.
            let credential;
            if (process.env.FIREBASE_SERVICE_ACCOUNT) {
                const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
                credential = cert(serviceAccount);
            } else {
                credential = applicationDefault();
            }

            const app = getApps().find(item => item.name === 'mixponto-vercel')
                || initializeApp({ projectId, databaseURL, credential }, 'mixponto-vercel');
            const auth = getAuth(app);
            const db = getDatabase(app);
            const store = criarStore({ databaseURL, credential, projectId });

            const vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
            const allowedOrigins = (process.env.ALLOWED_ORIGINS || vercelOrigin)
                .split(',').map(value => value.trim()).filter(Boolean);

            const config = {
                adminEmail: (process.env.PLATFORM_ADMIN_EMAIL || '').trim().toLowerCase(),
                adminUids: (process.env.PLATFORM_ADMIN_UIDS || '').split(',').map(value => value.trim()).filter(Boolean),
                resellerUids: (process.env.RESELLER_UIDS || '').split(',').map(value => value.trim()).filter(Boolean),
            };
            const gestao = criarGestao(db, auth, config, store);

            return criarHandler({
                gestao,
                verifyToken: async token => {
                    const identity = await auth.verifyIdToken(token, true);
                    const record = await auth.getUser(identity.uid);
                    return {
                        ...identity,
                        mixpontoGeral: record.customClaims?.mixpontoGeral === true,
                        mixpontoRevendedor: record.customClaims?.mixpontoRevendedor === true,
                    };
                },
                store,
                // O Vercel serve os arquivos estáticos de public/. A função trata somente /api.
                siteRoot: null,
                allowedOrigins,
            });
        })().catch(error => {
            handlerPromise = null;
            throw error;
        });
    }
    return handlerPromise;
}

export default async function api(req, res) {
    try {
        const handler = await getHandler();
        return await handler(req, res);
    } catch (error) {
        console.error('Falha na inicialização da API MixPonto:', error);
        if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
        }
        return res.end(JSON.stringify({ error: 'Serviço temporariamente indisponível. Verifique as variáveis de ambiente.' }));
    }
}
