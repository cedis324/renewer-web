document.addEventListener('DOMContentLoaded', () => {
  const roomInput = document.getElementById('adm-room');
  const dateInput = document.getElementById('adm-date');
  const loadButton = document.getElementById('adm-load');
  const tableBody = document.getElementById('adm-tbody');

  if (!roomInput || !dateInput || !loadButton || !tableBody) {
    return;
  }

  if (!dateInput.value) {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    dateInput.placeholder = `${y}-${m}-${d}`;
  }

  async function loadReservations() {
    const query = new URLSearchParams();
    if (roomInput.value) query.set('spaceId', roomInput.value.trim());
    if (dateInput.value) query.set('date', dateInput.value.trim());

    try {
      const response = await fetch(`/api/reservations/all?${query.toString()}`);
      const json = await response.json();

      tableBody.innerHTML = '';

      if (!json.ok || !Array.isArray(json.data) || json.data.length === 0) {
        tableBody.innerHTML =
          '<tr><td colspan="8" class="px-3 py-4 text-center text-gray-500">예약 내역이 없습니다.</td></tr>';
        return;
      }

      json.data.forEach((item) => {
        const tr = document.createElement('tr');
        tr.className = 'border-b hover:bg-gray-50';
        const statusBadge =
          item.status === 'confirmed'
            ? '<span class="rounded bg-green-100 px-2 py-1 text-xs text-green-800">확정</span>'
            : item.status === 'waitlist'
              ? '<span class="rounded bg-yellow-100 px-2 py-1 text-xs text-yellow-800">대기</span>'
              : '<span class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-800">취소</span>';

        tr.innerHTML = `
          <td class="px-3 py-2">${item.spaceId || ''}</td>
          <td class="px-3 py-2">${item.date || ''}</td>
          <td class="px-3 py-2">${item.timeSlot || ''}</td>
          <td class="px-3 py-2">${statusBadge}</td>
          <td class="px-3 py-2">${item.studentId || ''}</td>
          <td class="px-3 py-2">${item.studentName || ''}</td>
          <td class="px-3 py-2 text-xs text-gray-500">${item._id || item.id || ''}</td>
          <td class="px-3 py-2">
            ${
              item.status !== 'cancelled'
                ? `<button data-id="${item._id || item.id}" class="reservation-cancel-btn rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50">취소</button>`
                : ''
            }
          </td>
        `;
        tableBody.appendChild(tr);
      });

      tableBody.querySelectorAll('.reservation-cancel-btn').forEach((button) => {
        button.addEventListener('click', async () => {
          const id = button.getAttribute('data-id');
          if (!id) return;
          if (!confirm('정말 취소하시겠습니까?')) return;

          try {
            const response = await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
            const json = await response.json();
            if (!json.ok) {
              alert(`취소 실패: ${json.message || '알 수 없는 오류'}`);
              return;
            }
            alert(`취소 완료${json.promoted ? ' (대기열 승격됨)' : ''}`);
            loadReservations();
          } catch (error) {
            alert(`취소 실패: ${error.message}`);
          }
        });
      });
    } catch (error) {
      tableBody.innerHTML = `<tr><td colspan="8" class="px-3 py-4 text-center text-red-500">오류: ${error.message}</td></tr>`;
    }
  }

  loadButton.addEventListener('click', loadReservations);
  loadReservations();
});
