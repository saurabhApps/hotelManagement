package com.restaurant.order_service.config;

import com.restaurant.order_service.filter.JwtFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {


    private final JwtFilter jwtFilter;

    public SecurityConfig(JwtFilter jwtFilter){
        this.jwtFilter=jwtFilter;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf->csrf.disable())
                .cors(cors->{})
                .authorizeHttpRequests(auth -> auth

                        //.requestMatchers("/**").permitAll()

                        .requestMatchers("/auth/register").hasAuthority("ADMIN")
                        .requestMatchers("/auth/**").permitAll()

                        .requestMatchers(HttpMethod.GET,"/orders/kitchen/**").hasAnyAuthority("CHEF","ADMIN","WAITER")
                        .requestMatchers("/orders/ready/**").hasAnyAuthority("CHEF","ADMIN","WAITER")
                        .requestMatchers("/orders/tables").hasAnyAuthority("ADMIN","WAITER","CHEF")

                        .requestMatchers(HttpMethod.GET,"/menu/**").hasAnyAuthority("ADMIN","WAITER","CHEF")

                        .requestMatchers("/orders/**").hasAnyAuthority("WAITER", "ADMIN")

                        .requestMatchers(HttpMethod.GET,"/waiters","/waiters/**").hasAnyAuthority("ADMIN","WAITER")

                        .requestMatchers(HttpMethod.POST,"/waiters").hasAuthority("ADMIN")
                        .requestMatchers(HttpMethod.DELETE,"/waiters").hasAuthority("ADMIN")


                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);


        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }


}