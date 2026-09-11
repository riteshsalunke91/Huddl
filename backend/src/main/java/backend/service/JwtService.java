// package backend.service;

// import io.jsonwebtoken.Claims;
// import io.jsonwebtoken.Jwts;
// import io.jsonwebtoken.security.Keys;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.security.core.userdetails.UserDetails;
// import org.springframework.stereotype.Service;

// import javax.crypto.SecretKey;
// import java.util.Date;
// import java.util.function.Function;

// @Service
// public class JwtService {

//     @Value("${huddl.jwt.secret}")
//     private String secret;

//     @Value("${huddl.jwt.expiration-ms}")
//     private long expirationMs;


//     // =========================
//     // Extract username
//     // =========================
//     public String extractUsername(String token) {
//         return extractClaim(token, Claims::getSubject);
//     }


//     // =========================
//     // Extract any claim
//     // =========================
//     public <T> T extractClaim(
//             String token,
//             Function<Claims, T> claimsResolver
//     ) {

//         Claims claims = extractAllClaims(token);

//         return claimsResolver.apply(claims);
//     }


//     // =========================
//     // Extract all claims
//     // =========================
//     private Claims extractAllClaims(String token) {

//         SecretKey key = Keys.hmacShaKeyFor(
//                 secret.getBytes()
//         );

//         return Jwts.parser()
//                 .verifyWith(key)
//                 .build()
//                 .parseSignedClaims(token)
//                 .getPayload();
//     }


//     // =========================
//     // Check token expiration
//     // =========================
//     private boolean isTokenExpired(String token) {

//         return extractClaim(token, Claims::getExpiration)
//                 .before(new Date());
//     }


//     // =========================
//     // Validate token
//     // =========================
//     public boolean isTokenValid(
//             String token,
//             UserDetails userDetails
//     ) {

//         final String username = extractUsername(token);

//         return username != null
//                 && username.equals(userDetails.getUsername())
//                 && !isTokenExpired(token);
//     }


//     // =========================
//     // Generate token
//     // =========================
//     public String generateToken(UserDetails userDetails) {

//         SecretKey key = Keys.hmacShaKeyFor(
//                 secret.getBytes()
//         );

//         Date now = new Date();

//         Date expiration = new Date(
//                 now.getTime() + expirationMs
//         );

//         return Jwts.builder()
//                 .subject(userDetails.getUsername())
//                 .issuedAt(now)
//                 .expiration(expiration)
//                 .signWith(key)
//                 .compact();
//     }
// }