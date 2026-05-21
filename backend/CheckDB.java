import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class CheckDB {
    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/hexacore_db";
        String user = "root";
        String pass = "";
        try (Connection con = DriverManager.getConnection(url, user, pass);
                Statement stmt = con.createStatement()) {

            System.out.println("--- TABLES ---");
            ResultSet rs = stmt.executeQuery("SHOW TABLES");
            while (rs.next()) {
                String tableName = rs.getString(1);
                System.out.println("Table: " + tableName);

                try (Statement countStmt = con.createStatement();
                        ResultSet countRs = countStmt.executeQuery("SELECT COUNT(*) FROM " + tableName)) {
                    if (countRs.next()) {
                        System.out.println("  Rows: " + countRs.getInt(1));
                    }
                } catch (Exception e) {
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
