# ReparaAI — MVP Android

Aplicativo inicial em Expo/React Native com:
- Tela inicial inspirada no conceito visual.
- Formulário de triagem com integração real à API no backend.
- Histórico local no aparelho.
- Estimativa ilustrativa de orçamento.
- Conteúdo básico de aprendizado e segurança.

## Requisitos
- Node.js LTS instalado em um computador.
- Expo Go no Android para testar durante o desenvolvimento.
- Uma chave de API da OpenAI para habilitar os diagnósticos por IA.

## Rodar o aplicativo
1. Extraia a pasta `ReparaAI`.
2. Abra um terminal dentro dela.
3. Execute `npm install`.
4. Edite `App.tsx` e troque `http://SEU_IP_LOCAL:3000` pelo IP local do computador que executará o servidor (ex.: `http://192.168.0.10:3000`). Celular e computador devem estar na mesma rede Wi-Fi.
5. Execute `npx expo start` e leia o QR Code com o Expo Go.

## Ativar a IA
1. Entre na pasta `server`.
2. Execute `npm install`.
3. Copie `.env.example` para `.env`.
4. Coloque sua chave em `OPENAI_API_KEY` no arquivo `.env`.
5. Execute `npm start`.
6. Mantenha o servidor ligado. A chave fica no servidor, não dentro do APK.

A chave de API pode gerar cobranças conforme o uso e os preços do provedor. Não publique o arquivo `.env` nem compartilhe sua chave.

## Gerar APK instalável
Para gerar um APK de teste com EAS Build:
1. Instale/execute `npm install -g eas-cli`.
2. Execute `eas login`.
3. Execute `eas build:configure`.
4. Crie `eas.json` com:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

5. Execute `eas build -p android --profile preview`.

O APK será gerado pelo serviço de build do Expo. A integração de IA precisa de um servidor acessível pela internet em produção; o IP local serve apenas para testes na mesma rede.

## Limitações desta versão
- Sem cadastro/login e sincronização em nuvem.
- Diretório de assistências ainda não conectado a dados reais.
- Premium e pagamentos são apenas planejados, sem cobrança implementada.
- Faixas de orçamento são exemplos ilustrativos, não preços verificados.
- O APK ainda precisa ser compilado pelo EAS Build.
