import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'lib', 'data', 'db.json');

async function readDB() {
    const data = await fs.readFile(dbPath, 'utf-8');
    return JSON.parse(data);
}

export async function GET() {
    try {
        const db = await readDB();
        // Return users without sensitive password info
        const safeUsers = (db.users || []).map((u: any) => {
            const { password, ...rest } = u;
            return rest;
        });
        return NextResponse.json({ users: safeUsers });
    } catch (error) {
        return NextResponse.json({ error: 'Kullanıcılar yüklenemedi' }, { status: 500 });
    }
}
