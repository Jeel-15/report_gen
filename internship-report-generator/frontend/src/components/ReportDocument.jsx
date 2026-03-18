import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';

const gujaratiFontReady = false;

const GUJARATI_REGEX = /[\u0A80-\u0AFF]/;
const hasGujarati = (value = '') => GUJARATI_REGEX.test(String(value));

const getAbsoluteAssetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return apiBase ? `${apiBase}${normalizedPath}` : normalizedPath;
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Times-Roman',
    fontSize: 11,
    lineHeight: 1.4,
  },
  coverPage: {
    padding: 40,
    fontFamily: 'Times-Roman',
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '100%',
  },
  coverTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    fontSize: 9,
    color: '#666',
  },
  logoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  logoSlot: {
    width: 110,
    height: 70,
    marginHorizontal: 8,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoPlaceholder: {
    width: 100,
    height: 60,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 9,
    color: '#999',
  },
  logoImage: {
    width: 100,
    height: 60,
    objectFit: 'contain',
    marginBottom: 10,
  },
  coverTitle: {
    fontSize: 28,
    fontFamily: 'Times-Bold',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 30,
  },
  projectTitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    fontStyle: 'italic',
  },
  infoBox: {
    border: '1pt solid #333',
    padding: 20,
    marginVertical: 20,
    backgroundColor: '#fafafa',
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
    fontSize: 10,
  },
  infoLabel: {
    fontFamily: 'Times-Bold',
    width: 150,
    marginRight: 10,
  },
  infoValue: {
    flex: 1,
    flexWrap: 'wrap',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 9,
    color: '#666',
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 10,
  },
  centerBlock: {
    textAlign: 'center',
    fontSize: 10,
    marginBottom: 10,
  },

  // Table of Contents Styles
  tocTitle: {
    fontSize: 16,
    fontFamily: 'Times-Bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  tocRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    fontSize: 11,
  },
  tocNumber: {
    fontFamily: 'Times-Bold',
    marginRight: 10,
  },
  tocDots: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'dotted',
    marginHorizontal: 8,
    marginBottom: 2,
  },
  tocPageNumber: {
    fontFamily: 'Times-Bold',
    marginLeft: 10,
  },

  // Section Styles
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Times-Bold',
    borderBottomWidth: 2,
    borderBottomColor: '#000',
    paddingBottom: 4,
    marginBottom: 12,
    marginTop: 0,
  },
  bodyText: {
    textAlign: 'justify',
    lineHeight: 1.6,
    marginBottom: 10,
    fontSize: 11,
  },
  paragraph: {
    textAlign: 'justify',
    lineHeight: 1.6,
    marginBottom: 8,
    fontSize: 11,
  },
  gujaratiText: {
    fontFamily: 'NotoSansGujarati',
  },
  gujaratiTitle: {
    fontFamily: 'NotoSansGujarati',
    fontWeight: 700,
  },

  // Header/Footer
  header: {
    fontSize: 9,
    color: '#999',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 8,
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    fontSize: 9,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
});

const ReportDocument = ({ report, sections, generatedContent = {} }) => {
  const getStudentName = () => report?.user?.name || report?.studentName || 'N/A';
  const getRollNumber = () => report?.rollNumber || report?.user?.rollNumber || 'N/A';
  const getDegreeName = () => report?.degree?.name || 'N/A';
  const getMajorName = () => report?.major?.name || 'N/A';
  const getCollegeName = () => report?.college?.name || 'N/A';
  const getUniversityName = () => report?.university?.name || 'N/A';
  const getIndustryName = () => report?.industry?.name || 'N/A';
  const getInternshipTitle = () => report?.internshipTitle || 'N/A';
  const getPositionTitle = () => report?.positionTitle || 'N/A';
  const getDuration = () => report?.duration || 'N/A';
  const getStartDate = () => report?.startDate?.slice(0, 10) || 'N/A';
  const getEndDate = () => report?.endDate?.slice(0, 10) || 'N/A';
  const getSupervisorName = () => report?.supervisorName || 'N/A';
  const getSupervisorContact = () => report?.supervisorContact || 'N/A';
  const getAcademicYear = () => report?.academicYear || 'N/A';
  const getStudentEmail = () => report?.studentEmail || report?.user?.email || 'N/A';
  const getProjectTitle = () => report?.projectTitle || 'Untitled Project';
  const getCollegeLogo = () => getAbsoluteAssetUrl(report?.college?.logo);
  const getIndustryLogo = () => getAbsoluteAssetUrl(report?.industry?.logo);
  const getReportNo = () => report?._id ? String(report._id).slice(-6).toUpperCase() : 'N/A';
  const getInternshipYear = () => report?.academicYear || 'N/A';
  const getCompletedOn = () => report?.endDate?.slice(0, 10) || 'N/A';
  const valueStyle = (value) => (gujaratiFontReady && hasGujarati(value) ? styles.gujaratiText : null);
  const titleStyle = (value) => (gujaratiFontReady && hasGujarati(value) ? styles.gujaratiTitle : null);

  const rawCover = generatedContent?.__cover;
  const coverSettings = (!rawCover || typeof rawCover !== 'object' || Array.isArray(rawCover))
    ? { logoCount: 2, logos: [] }
    : {
      logoCount: Math.max(0, Math.min(4, Number(rawCover.logoCount) || 0)),
      logos: Array.isArray(rawCover.logos) ? rawCover.logos.filter((v) => typeof v === 'string' && v) : [],
    };

  const fallbackLogos = [getCollegeLogo(), getIndustryLogo()].filter(Boolean);
  const resolvedLogos = [...coverSettings.logos];
  for (const fallback of fallbackLogos) {
    if (resolvedLogos.length >= coverSettings.logoCount) break;
    if (!resolvedLogos.includes(fallback)) resolvedLogos.push(fallback);
  }

  const PageHeader = ({ studentName, projectTitle }) => (
    <View style={styles.header}>
      <Text style={[styles.headerLeft, valueStyle(studentName)]}>{studentName}</Text>
      <Text style={[styles.headerRight, valueStyle(projectTitle)]}>{projectTitle}</Text>
    </View>
  );

  const PageFooter = ({ pageNumber }) => (
    <View style={styles.footer}>
      <Text>Page {pageNumber}</Text>
    </View>
  );

  // Extract content as paragraphs
  const renderContent = (text = '') => {
    if (!text) return null;
    return text.split('\n').filter(p => p.trim()).map((para, idx) => (
      <Text key={idx} style={[styles.paragraph, valueStyle(para)]}>
        {para.trim()}
      </Text>
    ));
  };

  return (
    <Document title={`${getProjectTitle()}_Report`}>
      {/* PAGE 1: COVER PAGE */}
      <Page size="A4" style={styles.coverPage}>
        <View style={styles.coverTopMeta}>
          <Text>No {getReportNo()}</Text>
          <Text>Year - {getInternshipYear()}</Text>
        </View>

        {/* Logos */}
        {coverSettings.logoCount > 0 && (
          <View style={styles.logoRow}>
            {Array.from({ length: coverSettings.logoCount }).map((_, index) => (
              <View key={index} style={styles.logoSlot}>
                {resolvedLogos[index] ? (
                  <Image style={styles.logoImage} src={resolvedLogos[index]} />
                ) : (
                  <View style={styles.logoPlaceholder}>
                    <Text style={styles.logoText}>Logo {index + 1}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={styles.centerBlock}>
          <Text>A PROJECT REPORT</Text>
          <Text>Submitted By</Text>
          <Text style={valueStyle(getStudentName())}>{getStudentName()}</Text>
          <Text>Submitted To</Text>
          <Text style={valueStyle(getCollegeName())}>{getCollegeName()}</Text>
        </View>

        {/* Title */}
        <Text style={styles.coverTitle}>INTERNSHIP REPORT</Text>

        {/* Project Title */}
        <Text style={[styles.projectTitle, valueStyle(getProjectTitle())]}>"{getProjectTitle()}"</Text>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Student Name:</Text>
            <Text style={[styles.infoValue, valueStyle(getStudentName())]}>{getStudentName()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Roll Number:</Text>
            <Text style={[styles.infoValue, valueStyle(getRollNumber())]}>{getRollNumber()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Degree / Major:</Text>
            <Text style={[styles.infoValue, valueStyle(`${getDegreeName()} / ${getMajorName()}`)]}>{getDegreeName()} / {getMajorName()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>College:</Text>
            <Text style={[styles.infoValue, valueStyle(getCollegeName())]}>{getCollegeName()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>University:</Text>
            <Text style={[styles.infoValue, valueStyle(getUniversityName())]}>{getUniversityName()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Industry / Company:</Text>
            <Text style={[styles.infoValue, valueStyle(getIndustryName())]}>{getIndustryName()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Internship Title:</Text>
            <Text style={[styles.infoValue, valueStyle(getInternshipTitle())]}>{getInternshipTitle()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Position:</Text>
            <Text style={[styles.infoValue, valueStyle(getPositionTitle())]}>{getPositionTitle()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Duration:</Text>
            <Text style={[styles.infoValue, valueStyle(`${getDuration()} (${getStartDate()} to ${getEndDate()})`)]}>{getDuration()} ({getStartDate()} to {getEndDate()})</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Supervisor:</Text>
            <Text style={[styles.infoValue, valueStyle(getSupervisorName())]}>{getSupervisorName()}</Text>
          </View>
          {getSupervisorContact() !== 'N/A' && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Supervisor Contact:</Text>
              <Text style={[styles.infoValue, valueStyle(getSupervisorContact())]}>{getSupervisorContact()}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Academic Year:</Text>
            <Text style={[styles.infoValue, valueStyle(getAcademicYear())]}>{getAcademicYear()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Internship Completed On:</Text>
            <Text style={[styles.infoValue, valueStyle(getCompletedOn())]}>{getCompletedOn()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={[styles.infoValue, valueStyle(getStudentEmail())]}>{getStudentEmail()}</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footerText}>
          Prepared as part of internship academic submission
        </Text>
      </Page>

      {/* PAGE 2: TABLE OF CONTENTS */}
      <Page size="A4" style={styles.page}>
        <PageHeader studentName={getStudentName()} projectTitle={getProjectTitle()} />

        <Text style={styles.tocTitle}>TABLE OF CONTENTS</Text>

        {sections && sections.length > 0 && sections.map((section, index) => (
          <View key={section.key} style={styles.tocRow}>
            <Text style={styles.tocNumber}>{index + 1}.</Text>
            <Text>{section.title}</Text>
            <View style={styles.tocDots} />
            <Text style={styles.tocPageNumber}>{index + 3}</Text>
          </View>
        ))}

        <PageFooter pageNumber={2} />
      </Page>

      {/* PAGES 3+: CONTENT SECTIONS */}
      {sections && sections.length > 0 && sections.map((section, sectionIndex) => (
        <Page key={section.key} size="A4" style={styles.page} wrap>
          <PageHeader studentName={getStudentName()} projectTitle={getProjectTitle()} />

          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, titleStyle(section.title)]}>{section.title}</Text>
            {renderContent(generatedContent[section.key])}
          </View>

          <PageFooter pageNumber={sectionIndex + 3} />
        </Page>
      ))}

      {!!generatedContent?.references && (
        <Page size="A4" style={styles.page} wrap>
          <PageHeader studentName={getStudentName()} projectTitle={getProjectTitle()} />
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>References</Text>
            {renderContent(generatedContent.references)}
          </View>
          <PageFooter pageNumber={(sections?.length || 0) + 3} />
        </Page>
      )}
    </Document>
  );
};

export default ReportDocument;
