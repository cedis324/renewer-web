import { Router } from 'express';
import sessionAuth from '../middleware/sessionAuth.js';
import {
  renderHome,
  renderReservationPage,
  renderCheckinPage,
  renderOvernightPage,
  renderApplicationPage,
  renderPointsPage,
  renderMaintenancePage,
  renderAdminReservationsPage,
  renderAdminPointsPage,
  renderAdminMaintenancePage,
  renderLoginPage,
} from '../controllers/pageController.js';

const router = Router();

router.get('/', renderHome);
router.get('/reservation', renderReservationPage);
router.get('/checkin', renderCheckinPage);
router.get('/overnight', renderOvernightPage);
router.get('/application', renderApplicationPage);
router.get('/points', renderPointsPage);
router.get('/maintenance', renderMaintenancePage);

router.get('/login', (req, res) => {
  if (req.session?.isAdmin) {
    res.redirect('/admin/reservations');
    return;
  }
  renderLoginPage(req, res);
});

router.get('/admin', sessionAuth, (_req, res) => {
  res.redirect('/admin/reservations');
});

router.get('/admin/reservations', sessionAuth, renderAdminReservationsPage);
router.get('/admin/points', sessionAuth, renderAdminPointsPage);
router.get('/admin/maintenance', sessionAuth, renderAdminMaintenancePage);

export default router;
