import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '@/theme/theme';

type Props = {
  from: 'ai' | 'user';
  text: string;
};

export function ChatBubble({ from, text }: Props) {
  const isUser = from === 'user';
  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAi]}>
      <View style={[styles.bubble, isUser ? styles.user : styles.ai]}>
        <Text style={[styles.text, isUser ? styles.textUser : styles.textAi]}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: spacing.md },
  rowAi: { justifyContent: 'flex-start' },
  rowUser: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '85%', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.lg },
  ai: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderTopLeftRadius: radius.sm },
  user: { backgroundColor: colors.primary, borderTopRightRadius: radius.sm },
  text: { fontSize: fontSize.md, lineHeight: 21 },
  textAi: { color: colors.text },
  textUser: { color: colors.onPrimary },
});
