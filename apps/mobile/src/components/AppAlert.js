import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function AppAlert({ visible, title, message, buttons, onDismiss }) {
  const btns = buttons?.length ? buttons : [{ text: 'OK' }];

  return (
    <Modal
      transparent
      animationType="fade"
      visible={!!visible}
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <View style={s.overlay}>
        <View style={s.card}>
          {!!title && <Text style={s.title}>{title}</Text>}
          {!!message && <Text style={s.msg}>{message}</Text>}

          <View style={s.divider} />

          <View style={[s.btnRow, btns.length > 2 && s.btnCol]}>
            {btns.map((btn, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  s.btn,
                  btns.length <= 2 && i > 0 && s.btnBorderLeft,
                  btns.length > 2 && i > 0 && s.btnBorderTop,
                ]}
                onPress={() => { btn.onPress?.(); onDismiss?.(); }}
                activeOpacity={0.7}
              >
                <Text style={[
                  s.btnText,
                  btn.style === 'destructive' && s.txtDestructive,
                  btn.style === 'cancel'      && s.txtCancel,
                  !btn.style && i === btns.length - 1 && s.txtPrimary,
                ]}>
                  {btn.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    backgroundColor: '#111827',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2563EB30',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 20,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F8FAFC',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 4,
  },
  msg: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
  },
  btnRow: {
    flexDirection: 'row',
  },
  btnCol: {
    flexDirection: 'column',
  },
  btn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnBorderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: '#1E293B',
  },
  btnBorderTop: {
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  btnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  txtPrimary:     { color: '#2563EB' },
  txtDestructive: { color: '#EF4444' },
  txtCancel:      { color: '#64748B' },
});
