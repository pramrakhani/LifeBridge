import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TokenDisplay from '../components/TokenDisplay';

const JobAlertsScreen = ({ navigation }) => {
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState(['Education', 'Technology']);
  const [frequency, setFrequency] = useState('daily');

  const categories = [
    { id: 'Education', name: 'Education', icon: 'school' },
    { id: 'Design', name: 'Design', icon: 'color-palette' },
    { id: 'Creative', name: 'Creative', icon: 'brush' },
    { id: 'Language', name: 'Language', icon: 'language' },
    { id: 'Technology', name: 'Technology', icon: 'code-slash' },
    { id: 'Other', name: 'Other', icon: 'ellipsis-horizontal' },
  ];

  const frequencies = [
    { id: 'immediate', name: 'Immediate', description: 'Get notified as soon as new jobs are posted' },
    { id: 'daily', name: 'Daily Digest', description: 'Receive a summary once per day' },
    { id: 'weekly', name: 'Weekly Summary', description: 'Get a weekly roundup of new jobs' },
  ];

  const toggleCategory = (categoryId) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSaveSettings = () => {
    Alert.alert(
      'Settings Saved',
      'Your job alert preferences have been updated successfully.',
      [{ text: 'OK' }]
    );
  };

  const renderCategoryItem = (category) => (
    <TouchableOpacity
      key={category.id}
      style={[
        styles.categoryItem,
        selectedCategories.includes(category.id) && styles.categoryItemSelected
      ]}
      onPress={() => toggleCategory(category.id)}
    >
      <View style={styles.categoryInfo}>
        <Ionicons 
          name={category.icon} 
          size={20} 
          color={selectedCategories.includes(category.id) ? '#FF6B6B' : '#666'} 
        />
        <Text style={[
          styles.categoryName,
          selectedCategories.includes(category.id) && styles.categoryNameSelected
        ]}>
          {category.name}
        </Text>
      </View>
      {selectedCategories.includes(category.id) && (
        <Ionicons name="checkmark" size={20} color="#FF6B6B" />
      )}
    </TouchableOpacity>
  );

  const renderFrequencyItem = (freq) => (
    <TouchableOpacity
      key={freq.id}
      style={[
        styles.frequencyItem,
        frequency === freq.id && styles.frequencyItemSelected
      ]}
      onPress={() => setFrequency(freq.id)}
    >
      <View style={styles.frequencyInfo}>
        <Text style={[
          styles.frequencyName,
          frequency === freq.id && styles.frequencyNameSelected
        ]}>
          {freq.name}
        </Text>
        <Text style={styles.frequencyDescription}>{freq.description}</Text>
      </View>
      {frequency === freq.id && (
        <Ionicons name="checkmark" size={20} color="#FF6B6B" />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Alerts</Text>
        <TokenDisplay navigation={navigation} />
      </View>

      {/* Enable/Disable Alerts */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Job Alerts</Text>
          <Switch
            value={alertsEnabled}
            onValueChange={setAlertsEnabled}
            trackColor={{ false: '#E0E0E0', true: '#FF6B6B' }}
            thumbColor={alertsEnabled ? 'white' : '#F4F3F4'}
          />
        </View>
        <Text style={styles.sectionDescription}>
          Get notified about new job opportunities that match your interests
        </Text>
      </View>

      {alertsEnabled && (
        <>
          {/* Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <Text style={styles.sectionDescription}>
              Select the job categories you want to be notified about
            </Text>
            <View style={styles.categoriesList}>
              {categories.map(renderCategoryItem)}
            </View>
          </View>

          {/* Frequency */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notification Frequency</Text>
            <Text style={styles.sectionDescription}>
              Choose how often you want to receive notifications
            </Text>
            <View style={styles.frequenciesList}>
              {frequencies.map(renderFrequencyItem)}
            </View>
          </View>

          {/* Save Button */}
          <View style={styles.actionsSection}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveSettings}
            >
              <Text style={styles.saveButtonText}>Save Settings</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 10,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  categoriesList: {
    marginTop: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F8F9FA',
    marginBottom: 8,
  },
  categoryItemSelected: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  categoryNameSelected: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  frequenciesList: {
    marginTop: 16,
  },
  frequencyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F8F9FA',
    marginBottom: 8,
  },
  frequencyItemSelected: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  frequencyInfo: {
    flex: 1,
  },
  frequencyName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  frequencyNameSelected: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  frequencyDescription: {
    fontSize: 14,
    color: '#666',
  },
  actionsSection: {
    padding: 20,
    paddingBottom: 30,
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default JobAlertsScreen;

