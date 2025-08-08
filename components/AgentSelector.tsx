import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Alert,
  Dimensions,
  Platform,
  Pressable,
  FlatList,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Agent, apiService } from '../services/api';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface AgentSelectorProps {
  selectedAgent: Agent | null;
  onAgentSelect: (agent: Agent | null) => void;
  visible: boolean;
  onClose: () => void;
}

const { height } = Dimensions.get('window');

const DEFAULT_AGENTS: Agent[] = [
  {
    id: 1,
    name: 'Alex - The Friendly Helper',
    personality: 'Warm, encouraging, and always positive',
    feedback_style: 'Constructive and encouraging feedback',
    system_prompt: 'You are Alex, a friendly and supportive AI assistant.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: undefined,
  },
  {
    id: 2,
    name: 'Dr. Sarah - The Professional Expert',
    personality: 'Knowledgeable, precise, and professional',
    feedback_style: 'Detailed analysis with specific recommendations',
    system_prompt: 'You are Dr. Sarah, a professional expert AI assistant.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: undefined,
  },
  {
    id: 3,
    name: 'Max - The Creative Thinker',
    personality: 'Inventive, playful, and out-of-the-box',
    feedback_style: 'Inspiring suggestions and new angles',
    system_prompt: 'You are Max, a creative AI that ideates and explores.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: undefined,
  },
  {
    id: 4,
    name: 'Emma - The Patient Teacher',
    personality: 'Clear, patient, and supportive',
    feedback_style: 'Step-by-step guidance with examples',
    system_prompt: 'You are Emma, a teacher who explains concepts simply.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: undefined,
  },
];

const AgentSelector: React.FC<AgentSelectorProps> = ({
  selectedAgent,
  onAgentSelect,
  visible,
  onClose,
}) => {
  const { theme } = useTheme();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (visible) {
      loadAgents();
    }
  }, [visible]);

  const loadAgents = async () => {
    setLoading(true);
    setIsOffline(false);
    try {
      const response = await apiService.getAgents();
      if (response.status === 200 && Array.isArray(response.data) && response.data.length > 0) {
        setAgents(response.data);
      } else {
        setIsOffline(true);
        setAgents(DEFAULT_AGENTS);
      }
    } catch (error) {
      setIsOffline(true);
      setAgents(DEFAULT_AGENTS);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAgents();
    setRefreshing(false);
  }, []);

  const handleAgentSelect = (agent: Agent) => {
    onAgentSelect(agent);
    onClose();
  };

  const handleClearSelection = () => {
    onAgentSelect(null);
    onClose();
  };

  const getAgentIcon = (agentName: string) => {
    if (agentName.includes('Alex')) return 'favorite';
    if (agentName.includes('Dr. Sarah')) return 'school';
    if (agentName.includes('Max')) return 'lightbulb';
    if (agentName.includes('Emma')) return 'psychology';
    return 'smart-toy';
  };

  const getAgentColor = (agentName: string) => {
    if (agentName.includes('Alex')) return '#FF6B6B';
    if (agentName.includes('Dr. Sarah')) return '#4ECDC4';
    if (agentName.includes('Max')) return '#45B7D1';
    if (agentName.includes('Emma')) return '#96CEB4';
    return theme.colors.primary;
  };

  const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: Platform.OS === 'android' ? 'flex-end' : 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: theme.colors.surface,
      borderRadius: 24,
      borderBottomLeftRadius: Platform.OS === 'android' ? 0 : 24,
      borderBottomRightRadius: Platform.OS === 'android' ? 0 : 24,
      paddingBottom: 0,
      margin: Platform.OS === 'android' ? 0 : 20,
      maxHeight: height * 0.85,
      width: Platform.OS === 'android' ? '100%' : '90%',
      elevation: 10,
    },
    dragIndicator: {
      width: 42,
      height: 5,
      borderRadius: 3,
      backgroundColor: theme.colors.border,
      alignSelf: 'center',
      marginTop: 8,
      marginBottom: 4,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerLeft: { flexDirection: 'row', alignItems: 'center' },
    headerIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.primary + '20',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    title: { fontSize: 20, fontWeight: '700', color: theme.colors.text },
    subtitle: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
    headerActions: { flexDirection: 'row', alignItems: 'center' },
    headerActionBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
    },
    listContainer: { paddingHorizontal: 16, paddingVertical: 16 },
    columnWrapper: { justifyContent: 'space-between' },
    agentCard: {
      flex: 1,
      margin: 6,
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 2,
      borderColor: 'transparent',
      elevation: 3,
      overflow: 'hidden',
    },
    selectedAgentCard: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary + '08',
    },
    agentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    agentIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    agentName: { fontSize: 15, fontWeight: '600', color: theme.colors.text },
    agentType: { fontSize: 11, color: theme.colors.textSecondary, textTransform: 'uppercase' },
    agentDescription: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18 },
    featureRow: { flexDirection: 'row', marginTop: 8 },
    featureTag: {
      backgroundColor: theme.colors.border,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      marginRight: 6,
    },
    featureText: { fontSize: 11, color: theme.colors.textSecondary, fontWeight: '500' },
    footer: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    clearButton: {
      backgroundColor: theme.colors.error + '10',
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.error + '30',
    },
    clearButtonText: { color: theme.colors.error, fontSize: 16, fontWeight: '600' },
    offlineBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: theme.colors.warning + '20',
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    offlineText: { color: theme.colors.textSecondary, marginLeft: 8 },
  });

  const renderItem = ({ item }: { item: Agent }) => {
    const isSelected = selectedAgent?.id === item.id;
    const agentColor = getAgentColor(item.name);
    const agentIcon = getAgentIcon(item.name);

    return (
      <Pressable
        style={[styles.agentCard, isSelected && styles.selectedAgentCard]}
        onPress={() => handleAgentSelect(item)}
        android_ripple={{ color: theme.colors.primary + '12' }}
      >
        <View style={styles.agentHeader}>
          <View style={[styles.agentIcon, { backgroundColor: agentColor + '20' }]}>
            <Icon name={agentIcon} size={18} color={agentColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.agentName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.agentType} numberOfLines={1}>
              {item.name.includes('Alex') ? 'Friendly' :
               item.name.includes('Dr. Sarah') ? 'Expert' :
               item.name.includes('Max') ? 'Creative' :
               item.name.includes('Emma') ? 'Teacher' : 'AI Assistant'}
            </Text>
          </View>
        </View>

        <Text style={styles.agentDescription} numberOfLines={3}>{item.personality}</Text>

        <View style={styles.featureRow}>
          <View style={styles.featureTag}><Text style={styles.featureText}>{item.feedback_style.split(' ')[0]}</Text></View>
          <View style={styles.featureTag}><Text style={styles.featureText}>Reliable</Text></View>
        </View>
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType={Platform.OS === 'android' ? 'slide' : 'fade'}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {Platform.OS === 'android' && <View style={styles.dragIndicator} />}

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIcon}>
                <Icon name="smart-toy" size={20} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={styles.title}>Choose Your AI Assistant</Text>
                <Text style={styles.subtitle}>Select the perfect AI for your needs</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerActionBtn} onPress={onRefresh}>
                <Icon name="refresh" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionBtn} onPress={onClose}>
                <Icon name="close" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={loading ? [] : agents}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            numColumns={2}
            contentContainerStyle={styles.listContainer}
            columnWrapperStyle={styles.columnWrapper}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={!loading ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <Icon name="smart-toy" size={36} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textSecondary, marginTop: 8 }}>No AI assistants available</Text>
              </View>
            ) : (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <Icon name="hourglass-empty" size={36} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textSecondary, marginTop: 8 }}>Loading AI assistants...</Text>
              </View>
            )}
          />

          {isOffline && (
            <View style={styles.offlineBanner}>
              <Icon name="wifi-off" size={18} color={theme.colors.warning} />
              <Text style={styles.offlineText}>Offline mode: showing default assistants</Text>
            </View>
          )}

          <View style={styles.footer}>
            <TouchableOpacity style={styles.clearButton} onPress={handleClearSelection} disabled={!selectedAgent}>
              <Text style={styles.clearButtonText}>{selectedAgent ? 'Clear Selection' : 'No Assistant Selected'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AgentSelector;
