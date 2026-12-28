
import test from "node:test";
import assert from "node:assert/strict";

import notification from "../model/notification.model.js";

import {
    createNotificationRepo,
    getMyNotificationsRepo,
    markAllNotificationsAsReadRepo,
    deleteNotificationRepo,
    clearAllNotificationsRepo
} from "../repository/notifcationRepostory.js";

import {
    createNotificationService,
    getMyNotificationsService,
    markAllNotificationsAsReadService,
    deleteNotificationService,
    clearAllNotificationsService
} from "../service/notifcationService.js";

import {
    getMyNotificationsController,
    clearAllNotificationsController,
    deleteNotificationController,
    markAllNotificationsAsReadController
} from "../controller/notifcationController.js";


const recipient = "65a123456789123456789abc";
const notificationId = "65b123456789123456789abc";

const sampleNotification = {
    _id: notificationId,
    sender: null,
    senderType: "system",
    recipient: recipient,
    title: "Test notification",
    message: "This is a test notification.",
    isRead: false
};


// ======================================================
// REPOSITORY TESTS (5)
// ======================================================

test("1. createNotificationRepo should create a notification", async (t) => {

    const createdNotification = { ...sampleNotification };

    const create = t.mock.method(
        notification,
        "create",
        async (data) => createdNotification
    );

    const result = await createNotificationRepo(sampleNotification);

    assert.deepEqual(result, createdNotification);
    assert.equal(create.mock.callCount(), 1);
});


test("2. getMyNotificationsRepo should retrieve recipient notifications", async (t) => {

    const notifications = [sampleNotification];

    const sort = t.mock.fn(async () => notifications);

    const find = t.mock.method(
        notification,
        "find",
        () => ({ sort })
    );

    const result = await getMyNotificationsRepo(recipient);

    assert.deepEqual(result, notifications);
    assert.equal(find.mock.callCount(), 1);
    assert.deepEqual(find.mock.calls[0].arguments[0], {
        recipient: recipient
    });
    assert.equal(sort.mock.callCount(), 1);
});


test("3. markAllNotificationsAsReadRepo should mark all recipient notifications as read", async (t) => {

    const updateResult = {
        acknowledged: true,
        modifiedCount: 2
    };

    const updateMany = t.mock.method(
        notification,
        "updateMany",
        async () => updateResult
    );

    const result = await markAllNotificationsAsReadRepo(recipient);

    assert.deepEqual(result, updateResult);
    assert.equal(updateMany.mock.callCount(), 1);

    assert.deepEqual(updateMany.mock.calls[0].arguments[0], {
        recipient: recipient,
        isRead: false
    });

    assert.equal(
        updateMany.mock.calls[0].arguments[1].isRead,
        true
    );

    assert.ok(
        updateMany.mock.calls[0].arguments[1].readAt instanceof Date
    );
});


test("4. deleteNotificationRepo should delete one recipient notification", async (t) => {

    const deletedNotification = { ...sampleNotification };

    const findOneAndDelete = t.mock.method(
        notification,
        "findOneAndDelete",
        async () => deletedNotification
    );

    const result = await deleteNotificationRepo(
        notificationId,
        recipient
    );

    assert.deepEqual(result, deletedNotification);
    assert.equal(findOneAndDelete.mock.callCount(), 1);

    assert.deepEqual(findOneAndDelete.mock.calls[0].arguments[0], {
        _id: notificationId,
        recipient: recipient
    });
});


test("5. clearAllNotificationsRepo should delete all recipient notifications", async (t) => {

    const deleteResult = {
        acknowledged: true,
        deletedCount: 3
    };

    const deleteMany = t.mock.method(
        notification,
        "deleteMany",
        async () => deleteResult
    );

    const result = await clearAllNotificationsRepo(recipient);

    assert.deepEqual(result, deleteResult);
    assert.equal(deleteMany.mock.callCount(), 1);

    assert.deepEqual(deleteMany.mock.calls[0].arguments[0], {
        recipient: recipient
    });
});


// ======================================================
// SERVICE TESTS (5)
// ======================================================

test("6. createNotificationService should create a notification", async (t) => {

    const createdNotification = { ...sampleNotification };

    const create = t.mock.method(
        notification,
        "create",
        async (data) => {
            assert.equal(data.senderType, "system");
            assert.equal(data.recipient, recipient);
            assert.equal(data.isRead, false);

            return createdNotification;
        }
    );

    const result = await createNotificationService({
        sender: null,
        senderType: "system",
        recipient: recipient,
        title: "Test notification",
        message: "This is a test notification."
    });

    assert.deepEqual(result, createdNotification);
    assert.equal(create.mock.callCount(), 1);
});


test("7. getMyNotificationsService should retrieve the recipient notifications", async (t) => {

    const notifications = [sampleNotification];

    const sort = t.mock.fn(async () => notifications);

    t.mock.method(
        notification,
        "find",
        () => ({ sort })
    );

    const result = await getMyNotificationsService(recipient);

    assert.deepEqual(result, notifications);
    assert.equal(sort.mock.callCount(), 1);
});


test("8. markAllNotificationsAsReadService should mark recipient notifications as read", async (t) => {

    const updateResult = {
        acknowledged: true,
        modifiedCount: 2
    };

    const updateMany = t.mock.method(
        notification,
        "updateMany",
        async () => updateResult
    );

    const result = await markAllNotificationsAsReadService(recipient);

    assert.deepEqual(result, updateResult);
    assert.equal(updateMany.mock.callCount(), 1);

    assert.deepEqual(updateMany.mock.calls[0].arguments[0], {
        recipient: recipient,
        isRead: false
    });
});


test("9. deleteNotificationService should delete one recipient notification", async (t) => {

    const deletedNotification = { ...sampleNotification };

    const findOneAndDelete = t.mock.method(
        notification,
        "findOneAndDelete",
        async () => deletedNotification
    );

    const result = await deleteNotificationService(
        notificationId,
        recipient
    );

    assert.deepEqual(result, deletedNotification);
    assert.equal(findOneAndDelete.mock.callCount(), 1);
});


test("10. clearAllNotificationsService should clear recipient notifications", async (t) => {

    const deleteResult = {
        acknowledged: true,
        deletedCount: 3
    };

    const deleteMany = t.mock.method(
        notification,
        "deleteMany",
        async () => deleteResult
    );

    const result = await clearAllNotificationsService(recipient);

    assert.deepEqual(result, deleteResult);
    assert.equal(deleteMany.mock.callCount(), 1);
});


// ======================================================
// CONTROLLER TESTS (4)
// ======================================================

function createResponse() {

    const response = {};

    response.statusCode = null;
    response.body = null;

    response.status = function (statusCode) {
        response.statusCode = statusCode;
        return response;
    };

    response.json = function (body) {
        response.body = body;
        return response;
    };

    return response;
}


test("11. getMyNotificationsController should retrieve the user's notifications", async (t) => {

    const notifications = [sampleNotification];

    const sort = t.mock.fn(async () => notifications);

    t.mock.method(
        notification,
        "find",
        () => ({ sort })
    );

    const req = {
        user: {
            _id: recipient
        }
    };

    const res = createResponse();

    let nextError = null;

    const next = (error) => {
        nextError = error;
    };

    await getMyNotificationsController(req, res, next);

    assert.equal(nextError, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, notifications);
    assert.equal(res.body.success, true);
});


test("12. clearAllNotificationsController should clear the user's notifications", async (t) => {

    const deleteResult = {
        acknowledged: true,
        deletedCount: 3
    };

    t.mock.method(
        notification,
        "deleteMany",
        async () => deleteResult
    );

    const req = {
        user: {
            _id: recipient
        }
    };

    const res = createResponse();

    let nextError = null;

    const next = (error) => {
        nextError = error;
    };

    await clearAllNotificationsController(req, res, next);

    assert.equal(nextError, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, deleteResult);
    assert.equal(res.body.success, true);
});


test("13. deleteNotificationController should delete one notification", async (t) => {

    const deletedNotification = { ...sampleNotification };

    t.mock.method(
        notification,
        "findOneAndDelete",
        async () => deletedNotification
    );

    const req = {
        user: {
            _id: recipient
        },
        params: {
            _id: notificationId
        }
    };

    const res = createResponse();

    let nextError = null;

    const next = (error) => {
        nextError = error;
    };

    await deleteNotificationController(req, res, next);

    assert.equal(nextError, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, deletedNotification);
    assert.equal(res.body.success, true);
});


test("14. markAllNotificationsAsReadController should mark all notifications as read", async (t) => {

    const updateResult = {
        acknowledged: true,
        modifiedCount: 2
    };

    t.mock.method(
        notification,
        "updateMany",
        async () => updateResult
    );

    const req = {
        user: {
            _id: recipient
        }
    };

    const res = createResponse();

    let nextError = null;

    const next = (error) => {
        nextError = error;
    };

    await markAllNotificationsAsReadController(req, res, next);

    assert.equal(nextError, null);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, updateResult);
    assert.equal(res.body.success, true);
});
