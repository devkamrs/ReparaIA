import React, { useEffect, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";

const API_URL = "http://SEU_IP_LOCAL:3000"; // Configure com o endereço do servidor; veja README.
type Diagnosis = { id: string; date: string; brand: string; model: string; issue: string; result: string; };
type Tab = "Início" | "Diagnóstico" | "Histórico" | "Orçamento" | "Aprender";

const C = { bg:"#07111F", panel:"#101E31", panel2:"#14253B", blue:"#168BFF", cyan:"#24C7F4", text:"#F4F7FC", muted:"#9AAAC0", border:"#203653", green:"#16C79A", yellow:"#F6BE3B" };

export default function App() {
  const [tab, setTab] = useState<Tab>("Início");
  const [brand, setBrand] = useState("Xiaomi");
  const [model, setModel] = useState("");
  const [issue, setIssue] = useState("");
  const [started, setStarted] = useState("Recentemente");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [history, setHistory] = useState<Diagnosis[]>([]);
  const [budgetType, setBudgetType] = useState("Troca de tela");
  const [budgetBrand, setBudgetBrand] = useState("Intermediário");

  useEffect(() => { loadHistory(); }, []);
  async function loadHistory() {
    try { const raw = await AsyncStorage.getItem("reparaai_history"); if (raw) setHistory(JSON.parse(raw)); } catch {}
  }
  async function saveDiagnosis(d: Diagnosis) {
    const next = [d, ...history].slice(0, 30);
    setHistory(next);
    await AsyncStorage.setItem("reparaai_history", JSON.stringify(next));
  }
  async function diagnose() {
    if (!model.trim() || !issue.trim()) {
      Alert.alert("Faltam informações", "Informe o modelo do celular e descreva o problema.");
      return;
    }
    setLoading(true); setResult("");
    try {
      const response = await fetch(`${API_URL}/api/diagnose`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ brand, model, issue, started })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível realizar o diagnóstico.");
      const text = data.result || "A IA não retornou uma análise.";
      setResult(text);
      await saveDiagnosis({ id:String(Date.now()), date:new Date().toLocaleString("pt-BR"), brand, model, issue, result:text });
    } catch (e:any) {
      Alert.alert("Não foi possível conectar", e.message || "Confira se o servidor está ligado e se o endereço API_URL está correto.");
    } finally { setLoading(false); }
  }

  const Button = ({title,onPress,secondary=false}:any) => (
    <TouchableOpacity onPress={onPress} style={[s.button, secondary && s.secondary]} activeOpacity={0.85}>
      <Text style={[s.buttonText, secondary && {color:C.text}]}>{title}</Text>
    </TouchableOpacity>
  );
  const Card = ({children,style}:any) => <View style={[s.card,style]}>{children}</View>;
  const Heading = ({children}:any) => <Text style={s.heading}>{children}</Text>;

  function Home() {
    return <ScrollView contentContainerStyle={s.content}>
      <View style={s.brandRow}><View style={s.logo}><Text style={{fontSize:25}}>🔧</Text></View><View style={{flex:1}}><Text style={s.brand}>Repara<Text style={{color:C.blue}}>AI</Text></Text><Text style={s.sub}>Diagnóstico inteligente para seu celular</Text></View><Text style={{fontSize:22}}>⚙️</Text></View>
      <View style={s.hero}><Text style={s.eyebrow}>ASSISTENTE INTELIGENTE</Text><Text style={s.heroTitle}>Seu celular está com problema?</Text><Text style={s.heroSub}>Conte o que aconteceu e receba uma análise com possíveis causas e próximos passos.</Text><Button title="Fazer diagnóstico  →" onPress={()=>setTab("Diagnóstico")}/><Text style={s.heroFoot}>A análise é orientativa e não substitui um técnico.</Text></View>
      <Heading>O que você precisa?</Heading>
      <View style={s.grid}>
        {[
          ["🩺","Diagnóstico","Descubra possíveis causas","Diagnóstico"],
          ["💡","Soluções","Orientações seguras","Aprender"],
          ["💰","Orçamento","Estimativa de reparo","Orçamento"],
          ["📚","Aprendizado","Cuide melhor do aparelho","Aprender"]
        ].map((x:any)=><TouchableOpacity key={x[1]} style={s.tile} onPress={()=>setTab(x[3])}><Text style={s.tileIcon}>{x[0]}</Text><Text style={s.tileTitle}>{x[1]}</Text><Text style={s.tileSub}>{x[2]}</Text></TouchableOpacity>)}
      </View>
      <Card><Text style={s.tileTitle}>⭐ ReparaAI Premium</Text><Text style={s.body}>Estamos preparando recursos avançados para técnicos e usuários.</Text><Text style={s.muted}>Em breve • Não há cobrança nesta versão.</Text></Card>
    </ScrollView>
  }
  function Diagnosis() {
    return <ScrollView contentContainerStyle={s.content}><Heading>Diagnóstico com IA</Heading><Text style={s.body}>Preencha os dados para receber uma análise inicial.</Text>
      <Card>
        <Text style={s.label}>Marca</Text><View style={s.chips}>{["Xiaomi","Samsung","Motorola","Apple","Outra"].map(v=><TouchableOpacity key={v} onPress={()=>setBrand(v)} style={[s.chip,brand===v&&s.chipOn]}><Text style={s.chipText}>{v}</Text></TouchableOpacity>)}</View>
        <Text style={s.label}>Modelo do aparelho</Text><TextInput value={model} onChangeText={setModel} placeholder="Ex.: Redmi Note 15" placeholderTextColor={C.muted} style={s.input}/>
        <Text style={s.label}>Quando começou?</Text><View style={s.chips}>{["Hoje","Recentemente","Há semanas","Há meses"].map(v=><TouchableOpacity key={v} onPress={()=>setStarted(v)} style={[s.chip,started===v&&s.chipOn]}><Text style={s.chipText}>{v}</Text></TouchableOpacity>)}</View>
        <Text style={s.label}>Descreva o problema</Text><TextInput multiline value={issue} onChangeText={setIssue} placeholder="Ex.: a bateria descarrega muito rápido mesmo sem usar..." placeholderTextColor={C.muted} style={[s.input,s.multiline]}/>
        <Button title={loading?"Analisando...":"Analisar problema com IA"} onPress={diagnose}/>
        {loading&&<ActivityIndicator color={C.cyan} style={{marginTop:16}}/>}
      </Card>
      {!!result&&<Card><Text style={s.resultTitle}>Análise recebida</Text><Text style={s.body}>{result}</Text></Card>}
      <Text style={s.muted}>Segurança: não abra o aparelho, não perfure baterias e não tente reparos elétricos. Se houver aquecimento intenso, cheiro estranho ou bateria estufada, pare de usar e procure assistência.</Text>
    </ScrollView>
  }
  function History() {
    return <ScrollView contentContainerStyle={s.content}><Heading>Histórico</Heading>{history.length===0?<Card><Text style={s.tileTitle}>Ainda não há diagnósticos</Text><Text style={s.body}>Quando você fizer uma análise, ela aparecerá aqui.</Text></Card>:history.map(d=><Card key={d.id}><Text style={s.muted}>{d.date}</Text><Text style={s.tileTitle}>{d.brand} {d.model}</Text><Text style={s.body}>{d.issue}</Text><Text style={s.resultTitle}>Análise</Text><Text style={s.body}>{d.result}</Text></Card>)}</ScrollView>
  }
  function Budget() {
    const ranges:any = {"Troca de tela":{"Entrada":"R$ 180–450","Intermediário":"R$ 350–900","Premium":"R$ 700–2.000"},"Troca de bateria":{"Entrada":"R$ 100–250","Intermediário":"R$ 150–350","Premium":"R$ 250–600"},"Conector de carga":{"Entrada":"R$ 100–220","Intermediário":"R$ 130–300","Premium":"R$ 180–450"}};
    return <ScrollView contentContainerStyle={s.content}><Heading>Estimativa de orçamento</Heading><Text style={s.body}>Valores ilustrativos para planejamento, não são cotações de oficinas.</Text><Card><Text style={s.label}>Tipo de reparo</Text>{Object.keys(ranges).map(v=><TouchableOpacity key={v} onPress={()=>setBudgetType(v)} style={[s.option,budgetType===v&&s.optionOn]}><Text style={s.body}>{v}</Text></TouchableOpacity>)}<Text style={s.label}>Categoria do aparelho</Text><View style={s.chips}>{["Entrada","Intermediário","Premium"].map(v=><TouchableOpacity key={v} onPress={()=>setBudgetBrand(v)} style={[s.chip,budgetBrand===v&&s.chipOn]}><Text style={s.chipText}>{v}</Text></TouchableOpacity>)}</View><View style={s.price}><Text style={s.muted}>Faixa ilustrativa</Text><Text style={s.priceText}>{ranges[budgetType][budgetBrand]}</Text></View><Text style={s.muted}>O preço real depende do modelo, da peça, da região e da mão de obra. Solicite orçamento com um técnico.</Text></Card></ScrollView>
  }
  function Learn() {
    const tips=[["🔋","Bateria","Evite calor excessivo e use carregadores confiáveis. Se a bateria estufar, pare de usar e procure assistência."],["💧","Líquidos","Se molhar, desligue o aparelho se for seguro fazê-lo. Não use secador nem coloque para carregar; procure assistência."],["🧹","Armazenamento","Revise arquivos e aplicativos que não usa. Faça backup antes de apagar dados."],["🔌","Carregamento","Cabos danificados podem causar falhas. Substitua acessórios com sinais de desgaste."]];
    return <ScrollView contentContainerStyle={s.content}><Heading>Aprenda a cuidar</Heading>{tips.map(t=><Card key={t[1]}><Text style={s.tileIcon}>{t[0]}</Text><Text style={s.tileTitle}>{t[1]}</Text><Text style={s.body}>{t[2]}</Text></Card>)}</ScrollView>
  }
  const screens:any={"Início":<Home/>,"Diagnóstico":<Diagnosis/>,"Histórico":<History/>,"Orçamento":<Budget/>,"Aprender":<Learn/>};
  return <SafeAreaView style={s.safe}><StatusBar style="light"/><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":undefined}>{screens[tab]}<View style={s.nav}>{(["Início","Diagnóstico","Histórico","Orçamento","Aprender"] as Tab[]).map((v,i)=><TouchableOpacity key={v} onPress={()=>setTab(v)} style={s.navItem}><Text style={[s.navIcon,tab===v&&{color:C.blue}]}>{["⌂","⌕","▤","＄","▣"][i]}</Text><Text style={[s.navText,tab===v&&{color:C.blue}]}>{v}</Text></TouchableOpacity>)}</View></KeyboardAvoidingView></SafeAreaView>
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg}, content:{padding:20,paddingBottom:30,gap:16},
 brandRow:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:8},logo:{width:52,height:52,borderRadius:16,backgroundColor:"#102D50",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:C.blue},
 brand:{fontSize:27,fontWeight:"900",color:C.text},sub:{color:C.muted,fontSize:12,marginTop:2},hero:{backgroundColor:"#0C2C50",borderColor:"#1268B5",borderWidth:1,borderRadius:24,padding:20,gap:12},eyebrow:{color:C.cyan,fontSize:10,fontWeight:"800",letterSpacing:1.5},heroTitle:{fontSize:26,fontWeight:"900",color:C.text},heroSub:{fontSize:14,color:"#C2D4EA",lineHeight:21},heroFoot:{fontSize:10,color:"#9AB4D0"},button:{backgroundColor:C.blue,borderRadius:14,padding:15,alignItems:"center",marginTop:8},secondary:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.border},buttonText:{color:"white",fontWeight:"800",fontSize:15},
 heading:{color:C.text,fontSize:22,fontWeight:"900",marginTop:6},grid:{flexDirection:"row",flexWrap:"wrap",gap:12},tile:{width:"48%",flexGrow:1,backgroundColor:C.panel,borderRadius:19,borderWidth:1,borderColor:C.border,padding:16,minHeight:135},tileIcon:{fontSize:27,marginBottom:10},tileTitle:{color:C.text,fontSize:16,fontWeight:"800"},tileSub:{color:C.muted,fontSize:12,marginTop:6,lineHeight:18},card:{backgroundColor:C.panel,borderWidth:1,borderColor:C.border,borderRadius:19,padding:17,gap:10},body:{color:"#D0DAE8",fontSize:14,lineHeight:21},muted:{color:C.muted,fontSize:12,lineHeight:18},label:{color:C.text,fontSize:13,fontWeight:"800",marginTop:8},input:{backgroundColor:"#091625",borderWidth:1,borderColor:C.border,borderRadius:12,padding:13,color:C.text,fontSize:14},multiline:{minHeight:110,textAlignVertical:"top"},chips:{flexDirection:"row",flexWrap:"wrap",gap:8},chip:{paddingVertical:9,paddingHorizontal:12,borderRadius:20,backgroundColor:"#0A1727",borderWidth:1,borderColor:C.border},chipOn:{backgroundColor:"#123D69",borderColor:C.blue},chipText:{color:C.text,fontSize:12,fontWeight:"700"},resultTitle:{color:C.cyan,fontWeight:"900",fontSize:16},option:{padding:12,borderRadius:12,borderWidth:1,borderColor:C.border,backgroundColor:"#0A1727"},optionOn:{borderColor:C.blue,backgroundColor:"#123354"},price:{backgroundColor:"#0A1727",borderRadius:15,padding:17,alignItems:"center",marginVertical:8},priceText:{color:C.green,fontSize:27,fontWeight:"900"},nav:{flexDirection:"row",backgroundColor:"#091522",borderTopWidth:1,borderTopColor:C.border,paddingVertical:10,paddingBottom:Platform.OS==="android"?12:6},navItem:{flex:1,alignItems:"center",gap:3},navIcon:{fontSize:21,color:C.muted},navText:{fontSize:9,color:C.muted,fontWeight:"700"}
});
