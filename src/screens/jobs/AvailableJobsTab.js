import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

const AvailableJobsTab = ({ navigation }) => {
  const { jobs, applyToJob, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Jobs' },
    { id: 'active', label: 'Active' },
    { id: 'education', label: 'Education' },
    { id: 'design', label: 'Design' },
    { id: 'creative', label: 'Creative' },
    { id: 'language', label: 'Language' },
    { id: 'tech', label: 'Technology' },
  ];

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.requirements?.some(req => req.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = selectedFilter === 'all' || 
                         (selectedFilter === 'active' && (job.status === 'active' || job.status === 'open')) ||
                         job.category?.toLowerCase() === selectedFilter;
    
    const isNotMyJob = job.posterId !== currentUser?.id;
    const hasNotApplied = !job.applicants?.some(applicant => applicant.applicantId === currentUser?.id);
    
    return matchesSearch && matchesFilter && (job.status === 'active' || job.status === 'open') && isNotMyJob && hasNotApplied;
  });

  const handleApply = async (job) => {
    try {
      const success = await applyToJob(job.id);
      if (success) {
        Alert.alert(
          'Application Submitted!',
          `Your application for "${job.title}" has been submitted successfully.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Application Failed',
          'You have already applied to this job.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to submit application. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleJobPress = (job) => {
    navigation.navigate('JobDetails', { job });
  };

  const renderJobCard = ({ item: job }) => {
    const hasApplied = job.applicants?.some(applicant => applicant.applicantId === currentUser?.id);
    const applicationCount = job.applicants?.length || 0;

    return (
      <TouchableOpacity 
        style={styles.jobCard}
        onPress={() => handleJobPress(job)}
      >
        <View style={styles.jobHeader}>
          <View style={styles.jobTitleContainer}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <View style={styles.jobCategory}>
              <Text style={styles.jobCategoryText}>{job.category}</Text>
            </View>
          </View>
          <View style={styles.jobPayment}>
            <Ionicons 
              name={job.paymentType === 'paid' ? 'cash' : 'swap-horizontal'} 
              size={16} 
              color="#FF6B6B" 
            />
            <Text style={styles.jobPaymentText}>
              {job.paymentType === 'paid' ? job.amount : job.paymentType === 'token' ? job.amount : 'Skill Exchange'}
            </Text>
          </View>
        </View>

        <Text style={styles.jobDescription} numberOfLines={3}>
          {job.description}
        </Text>

        {job.requirements && job.requirements.length > 0 && (
          <View style={styles.requirementsContainer}>
            <Text style={styles.requirementsTitle}>Requirements:</Text>
            <View style={styles.requirementsList}>
              {job.requirements.slice(0, 3).map((req, index) => (
                <View key={index} style={styles.requirementTag}>
                  <Text style={styles.requirementText}>{req}</Text>
                </View>
              ))}
              {job.requirements.length > 3 && (
                <Text style={styles.moreRequirements}>
                  +{job.requirements.length - 3} more
                </Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.jobFooter}>
          <View style={styles.jobLocation}>
            <Ionicons name="location" size={14} color="#666" />
            <Text style={styles.jobLocationText}>{job.location}</Text>
          </View>
          <View style={styles.jobStats}>
            <Ionicons name="people" size={14} color="#666" />
            <Text style={styles.jobStatsText}>{applicationCount} applicants</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.applyButton,
            hasApplied && styles.appliedButton
          ]}
          onPress={() => handleApply(job)}
          disabled={hasApplied}
        >
          <LinearGradient
            colors={hasApplied ? ['#E0E0E0', '#C0C0C0'] : ['#FF6B6B', '#FF8E8E']}
            style={styles.applyButtonGradient}
          >
            <Ionicons 
              name={hasApplied ? 'checkmark' : 'send'} 
              size={16} 
              color="white" 
            />
            <Text style={styles.applyButtonText}>
              {hasApplied ? 'Applied' : 'Apply Now'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderFilterButton = (filter) => (
    <TouchableOpacity
      key={filter.id}
      style={[
        styles.filterButton,
        selectedFilter === filter.id && styles.activeFilter
      ]}
      onPress={() => setSelectedFilter(filter.id)}
    >
      <Text style={[
        styles.filterText,
        selectedFilter === filter.id && styles.activeFilterText
      ]}>
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header with Search and Job Alerts */}
      <View style={styles.headerContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs by title, description, or requirements..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
            >
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity 
          style={styles.alertsButton}
          onPress={() => navigation.navigate('JobAlerts')}
        >
          <Ionicons name="notifications" size={20} color="#FF6B6B" />
          <Text style={styles.alertsButtonText}>Alerts</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <FlatList
          data={filters}
          renderItem={({ item }) => renderFilterButton(item)}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Jobs List */}
      <View style={styles.jobsContainer}>
        <View style={styles.jobsHeader}>
          <Text style={styles.jobsCount}>
            {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} available
          </Text>
        </View>
        
        <FlatList
          data={filteredJobs}
          renderItem={renderJobCard}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.jobsList}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={64} color="#CCC" />
              <Text style={styles.emptyTitle}>No jobs found</Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Try adjusting your search terms' : 'Check back later for new opportunities'}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 8,
  },
  alertsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  alertsButtonText: {
    color: '#FF6B6B',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 8,
  },
  filterList: {
    paddingRight: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'white',
    marginRight: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  activeFilter: {
    backgroundColor: '#FF6B6B',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeFilterText: {
    color: 'white',
  },
  jobsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  jobsHeader: {
    marginBottom: 16,
  },
  jobsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  jobsList: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  jobCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  jobTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  jobCategory: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  jobCategoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FF6B6B',
  },
  jobPayment: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobPaymentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 4,
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  requirementsContainer: {
    marginTop: 16,
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  requirementsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  requirementTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 12,
    color: '#666',
  },
  moreRequirements: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    alignSelf: 'center',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  jobLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobLocationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  jobStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  jobStatsText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  applyButton: {
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  appliedButton: {
    opacity: 0.7,
  },
  applyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  applyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default AvailableJobsTab;
