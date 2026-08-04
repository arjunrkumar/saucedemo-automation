const { test, expect } = require('@playwright/test');
const { url } = require('node:inspector');

const BASE_URL = 'https://jsonplaceholder.typicode.com';

test('GET /posts/1 returns a valid post', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/posts/1`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    console.log(body);
    expect(body.id).toBe(1);
    expect(body).toHaveProperty('title');
    expect(body).toHaveProperty('body');
});

test('GET /posts/9999 returns 404 for a non-existent post', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/posts/9999`);
    expect(response.status()).toBe(404);
});

test('POST /posts creates a new post', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/posts`, {
    data:    {
        title: 'test api post',
        body: 'api testing post',
        userId: 1,
        }});
    expect(response.status()).toBe(201);
    const body = await response.json();
    console.log(body);
    expect(body.id).toBe(101);
    expect(body).toHaveProperty('title');
    expect(body).toHaveProperty('body');
});

test('PUT /posts/1 updates a post', async ({ request }) => {
    const response = await request.put(`${BASE_URL}/posts/1`, {
    data:    { 
        title: 'test api update post',
        body: 'api testing post',
        id: 101,
        }});
    expect(response.status()).toBe(200);
    const body = await response.json();
    console.log(body);
    expect(body.id).toBe(1);
    expect(body.title).toBe('test api update post');
});

test('DELETE /posts/1 deletes a post', async ({ request }) => {
    const response = await request.delete(`${BASE_URL}/posts/1`);
    expect(response.status()).toBe(200);
    const body = await response.json();
});