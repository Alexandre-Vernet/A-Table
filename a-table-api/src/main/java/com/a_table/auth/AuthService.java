package com.a_table.auth;

import com.a_table.config.mapper.UserMapper;
import com.a_table.user.User;
import com.a_table.exception.UserAlreadyExistException;
import com.a_table.exception.UserNotFoundException;
import com.a_table.user.UserEntity;
import com.a_table.user.UserRepository;
import jakarta.annotation.Resource;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@Transactional
public class AuthService {

    @Resource
    UserRepository userRepository;

    @Resource
    BCryptPasswordEncoder passwordEncoder;

    @Resource
    AuthenticationManager authenticationManager;

    @Resource
    JwtService jwtService;

    @Resource
    UserMapper userMapper;


    public String loginUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String jwtToken = jwtService.generateToken(userDetails);

        UserEntity userEntity = (UserEntity) authentication.getPrincipal();
        if (!userEntity.getIsAccountActive()) {
            userEntity.setIsAccountActive(true);
            userRepository.save(userEntity);
        }

        return jwtToken;
    }

    public User registerUser(User user) {
        boolean userExist = userRepository.existsByEmail(user.getEmail());
        if (userExist) {
            throw new UserAlreadyExistException();
        }

        // A client could otherwise supply the id of an existing account; since UserEntity uses
        // IDENTITY generation, a non-null id makes Spring Data JPA merge into (overwrite) that
        // row instead of inserting a new one, hijacking the targeted account.
        user.setId(null);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setIsAccountActive(true);
        UserEntity userEntity = userRepository.save(userMapper.dtoToEntity(user));

        return userMapper.entityToDto(userEntity);
    }

    public User getUserByEmail(String email) {
        UserEntity userEntity = userRepository.findByEmail(email).orElseThrow(UserNotFoundException::new);
        return userMapper.entityToDto(userEntity);
    }

    public Map<String, String> sendEmailForgotPassword(String email) {
        UserEntity userEntity = userRepository.findByEmail(email).orElseThrow(UserNotFoundException::new);

        UserDetails userDetails = UserEntity.builder()
                .id(userEntity.getId())
                .email(userEntity.getEmail())
                .build();

        String token = jwtService.generateToken(userDetails);
        return Map.of("token", token);
    }


    public void updatePassword(Long id, String newPassword) {
        UserEntity userEntity = userRepository.findById(id).orElseThrow(UserNotFoundException::new);
        userEntity.setPassword(passwordEncoder.encode(newPassword));
    }
}
