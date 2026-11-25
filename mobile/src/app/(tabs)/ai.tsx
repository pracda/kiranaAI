import { ComponentRef, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ActionReview, ActionReviewCard } from '@/components/ActionReviewCard';
import { ChatBubble } from '@/components/ChatBubble';
import { Chip } from '@/components/Chip';
import { aiChat, ChatMessage } from '@/api/aiApi';
import { useSession } from '@/data/session';
import { colors, fontSize, fontWeight, radius, spacing } from '@/theme/theme';

type Message =
  | { id: string; kind: 'text'; from: 'ai' | 'user'; text: string }
  | { id: string; kind: 'action'; action: ActionReview; status: 'pending' | 'confirmed' | 'cancelled' };

const SAMPLE_ACTION: ActionReview = {
  title: 'Record a sale for Ram Sharma',
  rows: [
    { label: 'Product', value: 'Rice · 5 kg' },
    { label: 'Total', value: 'NPR 750' },
    { label: 'Payment', value: 'Credit / Udharo' },
  ],
  note: "This will update sales, inventory, and Ram's credit balance.",
};

const INITIAL: Message[] = [
  { id: 'm1', kind: 'text', from: 'ai', text: 'Namaste! I’m your business assistant. What would you like to do today?' },
  { id: 'm2', kind: 'text', from: 'user', text: 'Ram Sharma le 5 kg rice udharo lagyo.' },
  {
    id: 'm3',
    kind: 'text',
    from: 'ai',
    text: 'I understood: Ram Sharma received 5 kg of rice on credit. The proposed sale total is NPR 750. Would you like to review it?',
  },
  { id: 'm4', kind: 'action', action: SAMPLE_ACTION, status: 'pending' },
];

const QUICK = ["Today's sales", 'Low stock', 'Who owes me?'];

/** M07 · AI Assistant */
export default function AiScreen() {
  const { currentBusiness, accessToken } = useSession();
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const scrollToEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);

  const resolveAction = (id: string, status: 'confirmed' | 'cancelled') => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id && m.kind === 'action' ? { ...m, status } : m)),
    );
  };

  const reply = (text: string) =>
    setMessages((prev) => [...prev, { id: `a${Date.now()}`, kind: 'text', from: 'ai', text }]);

  const send = async (text: string) => {
    const value = text.trim();
    if (!value || sending) return;

    const history: ChatMessage[] = messages
      .filter((m): m is Extract<Message, { kind: 'text' }> => m.kind === 'text')
      .map((m) => ({ role: m.from === 'user' ? 'user' : 'assistant', content: m.text }));

    setMessages((prev) => [...prev, { id: `u${Date.now()}`, kind: 'text', from: 'user', text: value }]);
    setInput('');
    scrollToEnd();

    if (!accessToken || !currentBusiness) {
      reply('In demo mode I can’t read live data. Sign in to ask about your real business.');
      scrollToEnd();
      return;
    }

    setSending(true);
    try {
      const res = await aiChat(
        { accessToken, businessId: currentBusiness.id },
        [...history, { role: 'user', content: value }],
      );
      reply(res.reply);
    } catch {
      reply('Sorry, I couldn’t reach the assistant service. Please try again.');
    } finally {
      setSending(false);
      scrollToEnd();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.titleBlock}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>AI Assistant</Text>
          <View style={styles.titleActions}>
            <Pressable onPress={() => router.push('/history')} accessibilityLabel="Conversation history" hitSlop={8}>
              <Ionicons name="time-outline" size={20} color={colors.textMuted} />
            </Pressable>
            <View style={styles.online}>
              <View style={styles.dot} />
              <Text style={styles.onlineText}>Online</Text>
            </View>
          </View>
        </View>
        <Text style={styles.sub}>Ask about your business or tell me what to do</Text>
        <Text style={styles.active}>
          ACTIVE BUSINESS · {(currentBusiness?.name ?? 'My business').toUpperCase()}
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.messages}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((m) =>
          m.kind === 'text' ? (
            <ChatBubble key={m.id} from={m.from} text={m.text} />
          ) : (
            <ActionReviewCard
              key={m.id}
              action={m.action}
              status={m.status}
              onConfirm={() => resolveAction(m.id, 'confirmed')}
              onCancel={() => resolveAction(m.id, 'cancelled')}
            />
          ),
        )}
      </ScrollView>

      <View style={styles.quickRow}>
        {QUICK.map((q) => (
          <Chip key={q} label={q} onPress={() => send(q)} />
        ))}
      </View>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type in Nepali or English..."
          placeholderTextColor={colors.textSubtle}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send(input)}
          returnKeyType="send"
        />
        <Pressable style={styles.sendBtn} onPress={() => send(input)} disabled={sending} accessibilityLabel="Send">
          {sending ? (
            <ActivityIndicator color={colors.onPrimary} size="small" />
          ) : (
            <Ionicons name="arrow-forward" size={18} color={colors.onPrimary} />
          )}
        </Pressable>
        <Pressable style={styles.micBtn} accessibilityLabel="Voice input">
          <Ionicons name="mic-outline" size={20} color={colors.primary} />
        </Pressable>
      </View>
      <Text style={styles.footnote}>Voice transcription is shown for review before any action is proposed.</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  titleBlock: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { fontSize: fontSize.xxl, color: colors.text, fontWeight: fontWeight.bold },
  online: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success },
  onlineText: { fontSize: fontSize.sm, color: colors.textMuted },
  sub: { fontSize: fontSize.sm, color: colors.textMuted, marginTop: 2 },
  active: { fontSize: fontSize.xs, color: colors.textSubtle, marginTop: spacing.sm, letterSpacing: 0.5 },
  messages: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  input: {
    flex: 1,
    minHeight: 46,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    fontSize: fontSize.md,
    color: colors.text,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footnote: { fontSize: fontSize.xs, color: colors.textSubtle, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
});
