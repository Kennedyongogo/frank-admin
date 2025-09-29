import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import dayjs from "dayjs";
import QRCode from "qrcode";
// Logo imports removed - assets folder not found

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: "Helvetica",
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  logoContainer: {
    alignItems: "center",
  },
  logo: {
    width: 60,
    height: 60,
    marginBottom: 5,
  },
  logoText: {
    fontSize: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  headerCenter: {
    flex: 1,
    textAlign: "center",
    marginHorizontal: 20,
  },
  title: {
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  horizontalRule: {
    borderBottomWidth: 2,
    borderBottomColor: "#000",
    marginBottom: 15,
  },
  addressContainer: {
    alignItems: "flex-end",
    marginBottom: 20,
  },
  address: {
    fontSize: 10,
    textAlign: "right",
    marginTop: 2,
  },
  searchTitle: {
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
    textDecoration: "underline",
  },
  content: {
    fontSize: 11,
    lineHeight: 1.6,
  },
  signatureSection: {
    marginTop: 60,
    fontSize: 11,
  },
  signatureLine: {
    width: 200,
    borderBottom: "1 solid black",
    marginBottom: 5,
  },
  adminDetails: {
    marginBottom: 10,
  },
  amountText: {
    fontSize: 10,
    borderWidth: 1,
    borderRadius: 10,
    padding: 5,
    alignSelf: "flex-end",
    marginTop: 5,
  },
  boldText: {
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
});

const SearchCertificate = ({
  search,
  parcel,
  ownership,
  valuation,
  billing,
}) => {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>REPUBLIC OF KENYA</Text>
          </View>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>OFFICE OF THE ADMINISTRATOR</Text>
            <Text style={styles.title}>VIHIGA COUNTY</Text>
          </View>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>VIHIGA COUNTY</Text>
          </View>
        </View>

        <View style={styles.horizontalRule} />

        <View style={styles.addressContainer}>
          <Text style={styles.address}>P.O. BOX 469-40300,</Text>
          <Text style={styles.address}>VIHIGA</Text>
          <Text style={styles.address}>
            DATE: {dayjs().format("DD/MM/YYYY")}
          </Text>
        </View>

        <Text style={styles.searchTitle}>SEARCH CERTIFICATE</Text>

        <View style={styles.content}>
          <Text>
            This is to certify that PLOT NO.{" "}
            <Text style={styles.boldText}>{search?.plotNumber}</Text> is within{" "}
            <Text style={styles.boldText}>
              {parcel?.data[0]?.AdminUnit?.name}
            </Text>{" "}
            is in our map/plan number{" "}
            <Text style={styles.boldText}>{parcel?.data[0]?.frNo}</Text> and is
            registered in the name of{" "}
            <Text style={styles.boldText}>{ownership?.data[0]?.name}</Text>. The
            plot is{" "}
            <Text style={styles.boldText}>
              {valuation?.data[0]?.developmentStatus === null
                ? "DEVELOPMENT STATUS UNKNOWN"
                : valuation?.data[0]?.developmentStatus === true
                ? "DEVELOPED"
                : "NOT DEVELOPED"}
            </Text>{" "}
            on the ground and it has outstanding arrears of{" "}
            <Text style={styles.boldText}>
              KSH {billing?.totalArrears?.toLocaleString()}
            </Text>{" "}
            for land rent and rate up to the year{" "}
            <Text style={styles.boldText}>{dayjs().format("YYYY")}</Text>.
          </Text>
        </View>

        <View style={styles.signatureSection}>
          <View style={styles.signatureLine} />
          <View style={styles.adminDetails}>
            <Text>LAND ADMINISTRATOR</Text>
            <Text>VIHIGA COUNTY</Text>
            <Text style={{ marginTop: 5 }}>{dayjs().format("DD/MM/YYYY")}</Text>
          </View>
          <Text style={styles.amountText}>KSHs 1000/=</Text>
        </View>
      </Page>
    </Document>
  );
};

export default SearchCertificate;
