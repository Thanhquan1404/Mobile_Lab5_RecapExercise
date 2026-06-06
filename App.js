import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Play, Square, Cpu, Activity, Info, RefreshCw, Zap } from 'lucide-react-native';

export default function App() {
  // --- STATES TO MANAGE CORE LOGIC ---
  const [count, setCount] = useState(0); // Progress counter 
  const [activeService, setActiveService] = useState('None'); // Tracks running service (Background / Foreground)
  const [isBound, setIsBound] = useState(false); // Tracks client-server binding state
  const [threadStatus, setThreadStatus] = useState('Idle'); // Tracks AsyncTask / Coroutines state
  const [loading, setLoading] = useState(false); // UI Loader for async tasks

  const serviceIntervalRef = useRef(null);

  // --- CLEANUP LIFECYCLE ---
  useEffect(() => {
    return () => {
      if (serviceIntervalRef.current) clearInterval(serviceIntervalRef.current);
    };
  }, []);

  // --- 1. IMPLEMENT BACKGROUND SERVICE SIMULATION ---
  const startBackgroundService = () => {
    stopAllServices(); 
    setActiveService('Background Service');
    setThreadStatus('Running in Background');
    
    console.log('--- Background Service Started ---');
    serviceIntervalRef.current = setInterval(() => {
      setCount((prev) => {
        const nextValue = prev + 1;
        console.log(`[Background Service Log] Current Count: ${nextValue}`);
        return nextValue;
      });
    }, 1000);
  };

  // --- 2. IMPLEMENT FOREGROUND SERVICE SIMULATION ---
  const startForegroundService = () => {
    stopAllServices();
    setActiveService('Foreground Service');
    setThreadStatus('Running in Foreground');
    
    Alert.alert(
      '🌸 Foreground Service Active',
      'System Notification: Step/Number counter is persistently tracking in the foreground.',
      [{ text: 'Understand' }]
    );

    serviceIntervalRef.current = setInterval(() => {
      setCount((prev) => prev + 1);
    }, 1000);
  };

  // --- 3. IMPLEMENT BOUND SERVICE SIMULATION ---
  const toggleBoundService = () => {
    if (activeService === 'None') {
      Alert.alert('Binding Error', 'No active service running to bind with. Please start a service first.');
      return;
    }

    if (isBound) {
      setIsBound(false);
      Alert.alert('Bound Service', 'Disconnected (Unbound) from the system service.');
    } else {
      setIsBound(true);
      Alert.alert(
        'Bound Service Connected',
        `Successfully bound to ${activeService}.\nFetched Current Data Count: ${count}`,
        [{ text: 'OK' }]
      );
    }
  };

  // --- 4. USE ASYNCTASK SIMULATION ---
  const runAsyncTask = () => {
    setThreadStatus('AsyncTask Triggered');
    setLoading(true);
    
    setTimeout(() => {
      setCount(0);
      setLoading(false);
      setThreadStatus('AsyncTask Finished');
      Alert.alert('AsyncTask Result', 'UI updated synchronously. Counter has been reset to 0.');
    }, 1200);
  };

  // --- 5. USE COROUTINES SIMULATION ---
  const runCoroutinesTask = async () => {
    setThreadStatus('Coroutines Suspended Job');
    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    setCount(999);
    setLoading(false);
    setThreadStatus('Coroutines Completed');
    Alert.alert('Coroutines Result', 'Asynchronous data fetched successfully! Set count to 999.');
  };

  // --- SERVICE SHUT DOWN ---
  const stopAllServices = () => {
    if (serviceIntervalRef.current) {
      clearInterval(serviceIntervalRef.current);
      serviceIntervalRef.current = null;
    }
    setActiveService('None');
    setIsBound(false);
    setThreadStatus('Idle');
    console.log('--- All System Services Stopped & Destroyed ---');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* APP HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>⛵ Recap Service Hub</Text>
          <Text style={styles.headerSubtitle}>Lab 5 - Services, Threading & Async Patterns</Text>
        </View>

        {/* MONITOR PANEL CARD */}
        <View style={styles.monitorCard}>
          <Text style={styles.panelLabel}>📡 SYSTEM STATE MONITOR</Text>
          
          <View style={styles.statusRow}>
            <Activity color={activeService !== 'None' ? '#2D9CDB' : '#A0AEC0'} size={18} />
            <Text style={styles.statusText}>
              Service State: <Text style={styles.boldText}>{activeService}</Text>
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Info color={isBound ? '#2D9CDB' : '#A0AEC0'} size={18} />
            <Text style={styles.statusText}>
              Bound Client Connection: <Text style={styles.boldText}>{isBound ? 'CONNECTED 🟢' : 'DISCONNECTED 🔴'}</Text>
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Zap color="#F2C94C" size={18} />
            <Text style={styles.statusText}>
              Thread Status: <Text style={styles.italicText}>{threadStatus}</Text>
            </Text>
          </View>

          {/* LARGE DIGITAL COUNTER */}
          <Text style={styles.counterValue}>{count}</Text>
          {loading && <ActivityIndicator size="small" color="#2D9CDB" style={{ marginBottom: 10 }} />}
          <Text style={styles.counterSubtext}>Simulated Incremental Progress</Text>
        </View>

        {/* SERVICE CONTROLS */}
        <Text style={styles.sectionTitle}>⚙️ Service Controls</Text>
        
        <View style={styles.buttonWrapper}>
          <TouchableOpacity style={styles.btnPrimary} onPress={startBackgroundService}>
            <Play color="#FFF" size={16} />
            <Text style={styles.btnText}>Start Background Task</Text>
          </TouchableOpacity>
          <Text style={styles.caption}>Runs a silent background counter (logs to console). No UI alerts.</Text>
        </View>

        <View style={styles.buttonWrapper}>
          <TouchableOpacity style={styles.btnPrimary} onPress={startForegroundService}>
            <Cpu color="#FFF" size={16} />
            <Text style={styles.btnText}>Start Foreground Service</Text>
          </TouchableOpacity>
          <Text style={styles.caption}>Shows a persistent system alert and updates counter visibly.</Text>
        </View>

        <View style={styles.buttonWrapper}>
          <TouchableOpacity 
            style={[styles.btnSecondary, isBound && styles.btnSecondaryActive]} 
            onPress={toggleBoundService}
          >
            <Text style={[styles.btnSecondaryText, isBound && styles.btnSecondaryTextActive]}>
              {isBound ? '🔗 Unbind from Service' : '🔌 Bind to Service'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.caption}>
            {isBound ? 'Disconnect from the running service' : 'Connect UI client to fetch current counter data'}
          </Text>
        </View>

        {/* THREADING ACTIONS */}
        <Text style={styles.sectionTitle}>🧵 Threading & Async Patterns</Text>
        <View style={styles.rowGrid}>
          <View style={styles.gridButtonWrapper}>
            <TouchableOpacity style={styles.btnOutline} onPress={runAsyncTask}>
              <RefreshCw color="#0F4C6B" size={16} />
              <Text style={styles.btnOutlineText}>Run AsyncTask</Text>
            </TouchableOpacity>
            <Text style={styles.captionSmall}>Synchronous blocking simulation – resets counter after 1.2s</Text>
          </View>

          <View style={styles.gridButtonWrapper}>
            <TouchableOpacity style={styles.btnOutline} onPress={runCoroutinesTask}>
              <Zap color="#0F4C6B" size={16} />
              <Text style={styles.btnOutlineText}>Run Coroutines</Text>
            </TouchableOpacity>
            <Text style={styles.captionSmall}>Non‑blocking async delay – sets counter to 999</Text>
          </View>
        </View>

        {/* DESTRUCTION */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity style={styles.btnDanger} onPress={stopAllServices}>
            <Square color="#FFF" size={14} />
            <Text style={styles.btnText}>Stop & Destroy Services</Text>
          </TouchableOpacity>
          <Text style={styles.caption}>Stops any running service, clears interval, resets all states</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// --- OCEANIC / NAVY BLUE DESIGN SYSTEM ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EFF6FF', // soft oceanic background
  },
  scrollContainer: {
    padding: 24,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0A3A4A',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#5A6E7A',
    marginTop: 4,
  },
  monitorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    marginBottom: 28,
    shadowColor: '#1E4A6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#D9EAF5',
  },
  panelLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2D9CDB',
    letterSpacing: 1,
    marginBottom: 14,
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusText: {
    fontSize: 13,
    color: '#2D3748',
    marginLeft: 10,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#0F4C6B',
  },
  italicText: {
    fontStyle: 'italic',
    color: '#5A6E7A',
    fontWeight: '500',
  },
  counterValue: {
    fontSize: 52,
    fontWeight: '800',
    color: '#0A3A4A',
    textAlign: 'center',
    marginVertical: 12,
  },
  counterSubtext: {
    fontSize: 11,
    color: '#8CA3B3',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F4C6B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 14,
    marginTop: 8,
  },
  buttonWrapper: {
    marginBottom: 18,
  },
  btnPrimary: {
    backgroundColor: '#1D7E9F',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1D7E9F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  btnSecondary: {
    backgroundColor: '#F0F7FC',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#B8D8EA',
  },
  btnSecondaryActive: {
    backgroundColor: '#1D7E9F',
    borderColor: '#1D7E9F',
  },
  btnSecondaryText: {
    color: '#1D7E9F',
    fontWeight: '600',
    fontSize: 14,
  },
  btnSecondaryTextActive: {
    color: '#FFFFFF',
  },
  btnOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B8D8EA',
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnOutlineText: {
    color: '#0F4C6B',
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 6,
  },
  btnDanger: {
    backgroundColor: '#D9534F',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8,
  },
  caption: {
    fontSize: 10,
    color: '#6D8EAA',
    marginTop: 6,
    marginHorizontal: 4,
  },
  captionSmall: {
    fontSize: 9,
    color: '#6D8EAA',
    marginTop: 5,
    textAlign: 'center',
  },
  rowGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  gridButtonWrapper: {
    width: '48%',
    marginBottom: 12,
  },
});