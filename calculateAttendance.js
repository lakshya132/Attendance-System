const calculateAttendance = (records) => {
  const totalClasses = records.length;
  const attendedClasses = records.filter((record) => record.status === 'Present').length;
  const attendancePercentage = totalClasses === 0 ? 0 : Number(((attendedClasses / totalClasses) * 100).toFixed(2));
  const lowAttendance = attendancePercentage < 75;

  return {
    totalClasses,
    attendedClasses,
    attendancePercentage,
    lowAttendance
  };
};

module.exports = calculateAttendance;
