document.addEventListener('DOMContentLoaded', () => {
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const formTitle = document.getElementById('formTitle');

  if (!tabLogin || !tabRegister || !loginForm || !registerForm || !formTitle) {
    return;
  }

  function activateLoginTab() {
    tabLogin.classList.add('border-blue-600', 'text-blue-600');
    tabRegister.classList.remove('border-blue-600', 'text-blue-600');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    formTitle.textContent = '관리자 로그인';
  }

  function activateRegisterTab() {
    tabRegister.classList.add('border-blue-600', 'text-blue-600');
    tabLogin.classList.remove('border-blue-600', 'text-blue-600');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    formTitle.textContent = '관리자 회원가입';
  }

  tabLogin.addEventListener('click', activateLoginTab);
  tabRegister.addEventListener('click', activateRegisterTab);

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorBox = document.getElementById('loginError');
    const errorText = document.getElementById('loginErrorText');

    errorBox.classList.add('hidden');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (data.ok) {
        alert('로그인 성공!');
        window.location.href = '/';
      } else {
        errorText.textContent = data.message || '로그인 실패';
        errorBox.classList.remove('hidden');
      }
    } catch (error) {
      errorText.textContent = '서버 오류';
      errorBox.classList.remove('hidden');
    }
  });

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPassword2').value;
    const errorBox = document.getElementById('registerError');
    const errorText = document.getElementById('registerErrorText');
    const successBox = document.getElementById('registerSuccess');
    const successText = document.getElementById('registerSuccessText');

    errorBox.classList.add('hidden');
    successBox.classList.add('hidden');

    if (password !== passwordConfirm) {
      errorText.textContent = '비밀번호가 일치하지 않습니다.';
      errorBox.classList.remove('hidden');
      return;
    }

    if (password.length < 8) {
      errorText.textContent = '비밀번호는 8자 이상이어야 합니다.';
      errorBox.classList.remove('hidden');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (data.ok) {
        successText.textContent = '계정 생성 완료! 이제 로그인 탭에서 로그인하세요.';
        successBox.classList.remove('hidden');
      } else {
        errorText.textContent = data.message || '회원가입 실패';
        errorBox.classList.remove('hidden');
      }
    } catch (error) {
      errorText.textContent = '서버 오류';
      errorBox.classList.remove('hidden');
    }
  });

  activateLoginTab();
});
